package com.fittrack.backend.controller;

import com.fittrack.backend.model.*;
import com.fittrack.backend.repository.DataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/members/{memberId}")
@CrossOrigin(originPatterns = "*")
public class MemberController {

    private final DataStore store = DataStore.getInstance();

    private Optional<Member> findMember(String memberId) {
        return store.users().findById(memberId)
                .filter(u -> u instanceof Member)
                .map(u -> (Member) u);
    }

    private static String titleCase(String s) {
        if (s == null || s.isBlank()) return "";
        return s.substring(0, 1).toUpperCase() + s.substring(1).toLowerCase();
    }

    // ---------------- MEMBERSHIP & PAYMENTS ----------------

    public record MembershipView(
            String tier,
            String period,
            String status,
            LocalDate start,
            LocalDate renew,
            long daysRemaining,
            List<String> inclusions
    ) {}

    public record BillingRow(
            String id,
            LocalDate date,
            String ref,
            String status,
            String tier,
            String period,
            double amount
    ) {}

    public record MembershipPageResponse(MembershipView plan, List<BillingRow> billing) {}

    public record PaymentSubmitRequest(String tier, String period, String ref) {}

    @GetMapping("/membership")
    public ResponseEntity<?> getMembership(@PathVariable String memberId) {
        if (findMember(memberId).isEmpty()) return ResponseEntity.notFound().build();

        Membership latest = store.memberships().findAll().stream()
                .filter(m -> memberId.equals(m.getMemberId()))
                .max(Comparator.comparing(Membership::getStartDate))
                .orElse(null);

        MembershipView planView = latest == null ? null : new MembershipView(
                titleCase(latest.getTier().name()),
                titleCase(latest.getCycle().name()),
                latest.isActive() ? "Active" : "Expired",
                latest.getStartDate(),
                latest.getRenewalDate(),
                latest.getDaysRemaining(),
                latest.getTier().getInclusions()
        );

        List<BillingRow> billing = store.billing().findAll().stream()
                .filter(b -> memberId.equals(b.getMemberId()))
                .sorted(Comparator.comparing(BillingRecord::getBillingDate).reversed())
                .map(b -> new BillingRow(
                        b.getId(),
                        b.getBillingDate(),
                        b.getReferenceNumber(),
                        titleCase(b.getStatus().name()),
                        titleCase(b.getTier().name()),
                        titleCase(b.getCycle().name()),
                        b.getAmount()
                ))
                .toList();

        return ResponseEntity.ok(new MembershipPageResponse(planView, billing));
    }

    @PostMapping("/payments")
    public ResponseEntity<?> submitPayment(@PathVariable String memberId, @RequestBody PaymentSubmitRequest req) {
        if (findMember(memberId).isEmpty()) return ResponseEntity.notFound().build();
        if (req.ref() == null || req.ref().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Reference number is required."));
        }

        MembershipTier tier;
        try {
            tier = MembershipTier.valueOf(req.tier().trim().toUpperCase());
        } catch (Exception e) {
            tier = MembershipTier.BRONZE;
        }

        BillingCycle cycle = BillingCycle.fromString(req.period());
        BillingRecord record = new BillingRecord(
                "B-" + UUID.randomUUID().toString().substring(0, 8),
                memberId,
                tier,
                cycle,
                req.ref().trim()
        );
        record.approve();
        store.billing().save(record);

        Membership current = store.memberships().findAll().stream()
                .filter(m -> memberId.equals(m.getMemberId()))
                .max(Comparator.comparing(Membership::getStartDate))
                .orElse(null);
        if (current != null) {
            current.renew(tier, cycle);
            store.memberships().save(current);
        } else {
            store.memberships().save(new Membership(
                    "MS-" + UUID.randomUUID().toString().substring(0, 8),
                    memberId, tier, cycle, LocalDate.now()
            ));
        }
        store.notifications().save(new Notification(
                "N-" + UUID.randomUUID().toString().substring(0, 8),
                memberId,
                Notification.Type.MEMBERSHIP_RENEWED,
                "Membership updated",
                "Your " + titleCase(tier.name()) + " (" + titleCase(cycle.name()) + ") membership is now active.",
                LocalDateTime.now()
        ));

        return ResponseEntity.status(HttpStatus.CREATED).body(new BillingRow(
                record.getId(),
                record.getBillingDate(),
                record.getReferenceNumber(),
                titleCase(record.getStatus().name()),
                titleCase(record.getTier().name()),
                titleCase(record.getCycle().name()),
                record.getAmount()
        ));
    }

    // ---------------- TRAINER DETAILS ----------------

    public record TrainerDetailsResponse(
            String id,
            String firstName,
            String lastName,
            String education,
            String specialization,
            String experience,
            String clients,
            String message
    ) {}

    @GetMapping("/trainer")
    public ResponseEntity<?> getAssignedTrainer(@PathVariable String memberId) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();

        String trainerId = optMember.get().getAssignedTrainerId();
        if (trainerId == null) return ResponseEntity.ok(Map.of("assigned", false));

        return store.users().findById(trainerId)
                .filter(u -> u instanceof Trainer)
                .map(u -> (Trainer) u)
                .map(t -> {
                    int clientCount = store.users().findMembersByTrainer(t.getId()).size();
                    return ResponseEntity.<Object>ok(new TrainerDetailsResponse(
                            t.getId(),
                            t.getFirstName(),
                            t.getLastName(),
                            t.getEducation(),
                            t.getSpecialization(),
                            t.getYearsOfExperience() + " years | Gym Trainer",
                            clientCount + (clientCount == 1 ? " client" : " clients"),
                            t.getShortMessage()
                    ));
                })
                .orElseGet(() -> ResponseEntity.ok(Map.of("assigned", false)));
    }

    // ---------------- WORKOUT PLAN & RESCHEDULING ----------------

    public record ExerciseItem(String name, String reps, int sets) {}
    public record MealItem(String label, String items) {}
    public record DietView(String kcal, String protein, String carbs, String water, List<MealItem> meals) {}
    public record SessionPlanItem(
            String id,
            LocalDate date,
            String title,
            String goal,
            String time,
            String status,
            List<ExerciseItem> exercises
    ) {}
    public record RescheduleItem(
            String id,
            String sessionId,
            LocalDate originalDate,
            LocalDate newDate,
            String slot,
            String reason,
            String status
    ) {}
    public record WorkoutPlanResponse(
            List<SessionPlanItem> sessions,
            DietView diet,
            List<RescheduleItem> requests
    ) {}
    public record CreateRescheduleRequest(String sessionId, String newDate, String slot, String reason) {}

    private DietView buildDietView(String memberId) {
        DietPlan dp = store.plans().findDietPlansByMember(memberId).stream()
                .filter(p -> !p.isDraft())
                .findFirst()
                .orElse(null);

        if (dp == null) {
            return new DietView("2,400", "150g", "260g", "3.0L", List.of(
                    new MealItem("Breakfast", "Oatmeal, Eggs & Fruit"),
                    new MealItem("Lunch", "Grilled Chicken & Brown Rice"),
                    new MealItem("Dinner", "Lean Fish & Vegetables")
            ));
        }

        List<MealItem> meals = dp.getMeals().isEmpty()
                ? List.of(new MealItem("Daily Plan", dp.getDietaryNotes() != null ? dp.getDietaryNotes() : dp.getPlanName()))
                : dp.getMeals().stream().map(m -> new MealItem(m.getLabel(), m.getItems())).toList();

        return new DietView(
                String.format("%,d", dp.getDailyEnergyKcal()),
                dp.getProteinGrams() + "g",
                dp.getCarbsGrams() + "g",
                dp.getDailyWaterLiters() + "L",
                meals
        );
    }

    private List<ExerciseItem> exercisesForSession(WorkoutPlan wp, TrainingSession s) {
        if (wp == null || wp.getExercises().isEmpty()) {
            return List.of(new ExerciseItem(s.getTitle() + " Routine", "8-12", Math.max(3, s.getTotalExercises())));
        }
        List<ExerciseItem> matched = wp.getExercises().stream()
                .filter(e -> s.getRoutineCategory() != null && e.getRoutineCategory().equalsIgnoreCase(s.getRoutineCategory()))
                .map(e -> new ExerciseItem(e.getName(), e.getReps(), e.getSets()))
                .toList();
        if (!matched.isEmpty()) return matched;
        return wp.getExercises().stream()
                .limit(4)
                .map(e -> new ExerciseItem(e.getName(), e.getReps(), e.getSets()))
                .toList();
    }

    @GetMapping("/workout-plan")
    public ResponseEntity<?> getWorkoutPlan(@PathVariable String memberId) {
        if (findMember(memberId).isEmpty()) return ResponseEntity.notFound().build();

        WorkoutPlan wp = store.plans().findWorkoutPlansByMember(memberId).stream()
                .filter(p -> !p.isDraft())
                .findFirst()
                .orElse(null);

        DateTimeFormatter tf = DateTimeFormatter.ofPattern("h:mm a", Locale.US);

        List<TrainingSession> memberSessions = store.sessions().findAll().stream()
                .filter(s -> memberId.equals(s.getMemberId()))
                .sorted(Comparator.comparing(TrainingSession::getDate))
                .toList();

        List<SessionPlanItem> sessions = memberSessions.stream()
                .map(s -> new SessionPlanItem(
                        s.getId(),
                        s.getDate(),
                        s.getTitle(),
                        s.getRoutineCategory() != null ? s.getRoutineCategory() : (wp != null ? wp.getGoal() : "Fitness"),
                        s.getStartTime() != null ? s.getStartTime().format(tf) : "6:00 PM",
                        s.getStatus().name(),
                        exercisesForSession(wp, s)
                ))
                .toList();

        Map<String, LocalDate> sessionDates = new HashMap<>();
        for (TrainingSession s : memberSessions) sessionDates.put(s.getId(), s.getDate());

        List<RescheduleItem> requests = store.reschedules().findAll().stream()
                .filter(r -> memberId.equals(r.getMemberId()))
                .sorted(Comparator.comparing(RescheduleRequest::getCreatedAt).reversed())
                .map(r -> new RescheduleItem(
                        r.getId(),
                        r.getSessionId(),
                        sessionDates.getOrDefault(r.getSessionId(), r.getRequestedDate()),
                        r.getRequestedDate(),
                        r.getRequestedTime() != null ? r.getRequestedTime().format(tf) : "6:00 PM",
                        r.getReason(),
                        r.getStatus().name()
                ))
                .toList();

        return ResponseEntity.ok(new WorkoutPlanResponse(sessions, buildDietView(memberId), requests));
    }

    @PostMapping("/reschedules")
    public ResponseEntity<?> createReschedule(@PathVariable String memberId, @RequestBody CreateRescheduleRequest req) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();

        TrainingSession session = store.sessions().findById(req.sessionId()).orElse(null);
        if (session == null || !memberId.equals(session.getMemberId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Selected training session was not found."));
        }

        LocalDate newDate;
        try {
            newDate = LocalDate.parse(req.newDate().trim());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid requested date."));
        }

        LocalTime newTime = LocalTime.of(18, 0);
        if (req.slot() != null && !req.slot().isBlank()) {
            try {
                newTime = LocalTime.parse(req.slot().trim().toUpperCase(), DateTimeFormatter.ofPattern("h:mm a", Locale.US));
            } catch (Exception ignored) {}
        }

        String trainerId = session.getTrainerId() != null ? session.getTrainerId() : optMember.get().getAssignedTrainerId();
        RescheduleRequest created = new RescheduleRequest(
                "RR-" + UUID.randomUUID().toString().substring(0, 8),
                session.getId(),
                memberId,
                trainerId,
                newDate,
                newTime,
                req.reason() != null ? req.reason().trim() : ""
        );
        store.reschedules().save(created);

        DateTimeFormatter tf = DateTimeFormatter.ofPattern("h:mm a", Locale.US);
        return ResponseEntity.status(HttpStatus.CREATED).body(new RescheduleItem(
                created.getId(),
                created.getSessionId(),
                session.getDate(),
                created.getRequestedDate(),
                created.getRequestedTime().format(tf),
                created.getReason(),
                created.getStatus().name()
        ));
    }

    // ---------------- WORKOUT LOGS ----------------

    public record WorkoutLogDetailItem(
            String id,
            String title,
            String date,
            String duration,
            String weight,
            int done,
            int total,
            String status,
            String goal,
            String note,
            List<ExerciseItem> exercises,
            DietView diet
    ) {}

    @GetMapping("/workout-logs")
    public ResponseEntity<?> getWorkoutLogs(@PathVariable String memberId) {
        if (findMember(memberId).isEmpty()) return ResponseEntity.notFound().build();

        WorkoutPlan wp = store.plans().findWorkoutPlansByMember(memberId).stream()
                .filter(p -> !p.isDraft())
                .findFirst()
                .orElse(null);
        DietView diet = buildDietView(memberId);
        DateTimeFormatter df = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US);

        LocalDate today = LocalDate.now();
        List<WorkoutLogDetailItem> logs = store.sessions().findAll().stream()
                .filter(s -> memberId.equals(s.getMemberId()))
                .filter(s -> s.getStatus() != TrainingSession.Status.SCHEDULED)
                .filter(s-> !s.getDate().isAfter(today))
                .sorted(Comparator.comparing(TrainingSession::getDate).reversed())
                .map(s -> {
                    String statusKey = switch (s.getStatus()) {
                        case COMPLETED -> "completed";
                        case RESCHEDULED -> "rescheduled";
                        case NO_SHOW -> "no-show";
                        case STARTED -> "started";
                        case SCHEDULED -> "scheduled";
                    };
                    String note = switch (s.getStatus()) {
                        case NO_SHOW -> "Session missed. No workout was recorded for this day.";
                        case RESCHEDULED -> "Session rescheduled.";
                        default -> null;
                    };
                    boolean didRun = s.getStatus() == TrainingSession.Status.COMPLETED || s.getStatus() == TrainingSession.Status.STARTED;
                    return new WorkoutLogDetailItem(
                            s.getId(),
                            s.getTitle(),
                            s.getDate().format(df),
                            didRun ? s.getDurationMinutes() + " min" : "--",
                            didRun && s.getLoadKg() > 0 ? s.getLoadKg() + "kg" : "--",
                            s.getExercisesCompleted(),
                            s.getTotalExercises(),
                            statusKey,
                            s.getRoutineCategory() != null ? s.getRoutineCategory() : "Strength",
                            note,
                            exercisesForSession(wp, s),
                            diet
                    );
                })
                .toList();

        return ResponseEntity.ok(logs);
    }

    // ---------------- PROGRESS ----------------

    public record ProgressPointItem(int day, double value) {}
    public record MonthProgress(String month, List<Integer> xTicks, List<ProgressPointItem> points) {}
    public record MetricCard(String label, double value, String unit) {}
    public record LatestSessionInfo(String title, String when, String trainer, String status) {}
    public record ProgressPageResponse(
            Map<String, MonthProgress> progressByMonth,
            List<MetricCard> metrics,
            LatestSessionInfo latestSession,
            String trainerMessage
    ) {}

    @GetMapping("/progress")
    public ResponseEntity<?> getProgress(@PathVariable String memberId) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();
        Member member = optMember.get();

        List<BodyMetric> sorted = store.metrics().findAll().stream()
                .filter(m -> memberId.equals(m.getMemberId()))
                .sorted(Comparator.comparing(BodyMetric::getRecordedDate))
                .toList();

        Map<String, List<BodyMetric>> byMonth = new LinkedHashMap<>();
        DateTimeFormatter monthKeyFmt = DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US);
        DateTimeFormatter shortMonthFmt = DateTimeFormatter.ofPattern("MMM", Locale.US);

        for (BodyMetric m : sorted) {
            String key = m.getRecordedDate().format(monthKeyFmt);
            byMonth.computeIfAbsent(key, k -> new ArrayList<>()).add(m);
        }

        Map<String, MonthProgress> progressByMonth = new LinkedHashMap<>();
        List<String> keys = new ArrayList<>(byMonth.keySet());
        Collections.reverse(keys); // newest month first
        for (String key : keys) {
            List<BodyMetric> list = byMonth.get(key);
            String shortMonth = list.get(0).getRecordedDate().format(shortMonthFmt);
            List<ProgressPointItem> pts = list.stream()
                    .map(m -> new ProgressPointItem(m.getRecordedDate().getDayOfMonth(), m.getMuscleMassKg()))
                    .toList();
            List<Integer> ticks = pts.stream().map(ProgressPointItem::day).distinct().toList();
            progressByMonth.put(key, new MonthProgress(shortMonth, ticks, pts));
        }

        BodyMetric latestMetric = sorted.isEmpty() ? null : sorted.get(sorted.size() - 1);
        List<MetricCard> metricCards = latestMetric == null ? List.of() : List.of(
                new MetricCard("Current Weight", latestMetric.getWeightKg(), "kg"),
                new MetricCard("Body fat %", latestMetric.getBodyFatPercent(), "%"),
                new MetricCard("Muscle Mass", latestMetric.getMuscleMassKg(), "kg"),
                new MetricCard("BMI", latestMetric.getBmi(), "")
        );

        Trainer trainer = member.getAssignedTrainerId() == null ? null :
                store.users().findById(member.getAssignedTrainerId())
                        .filter(u -> u instanceof Trainer)
                        .map(u -> (Trainer) u)
                        .orElse(null);

        String trainerName = trainer != null ? trainer.getFullName() : "Your Trainer";
        String trainerMsg = trainer != null && trainer.getShortMessage() != null
                ? trainer.getShortMessage()
                : "Stay consistent and keep logging your workouts!";

        TrainingSession latestSess = store.sessions().findAll().stream()
                .filter(s -> memberId.equals(s.getMemberId()))
                .max(Comparator.comparing(TrainingSession::getDate).thenComparing(TrainingSession::getStartTime))
                .orElse(null);

        DateTimeFormatter df = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US);
        DateTimeFormatter tf = DateTimeFormatter.ofPattern("h:mm a", Locale.US);

        LatestSessionInfo sessionInfo = latestSess == null
                ? new LatestSessionInfo("No sessions yet", "Schedule a session with your trainer", trainerName, "scheduled")
                : new LatestSessionInfo(
                latestSess.getTitle(),
                latestSess.getDate().format(df) + " · " + latestSess.getStartTime().format(tf),
                trainerName,
                latestSess.getStatus() == TrainingSession.Status.NO_SHOW ? "no-show"
                        : latestSess.getStatus().name().toLowerCase()
        );

        return ResponseEntity.ok(new ProgressPageResponse(progressByMonth, metricCards, sessionInfo, trainerMsg));
    }

    // ---------------- PROFILE & PASSWORD ----------------

    public record ProfileView(
            String firstName,
            String lastName,
            String email,
            String phone,
            String goal,
            String weight,
            String height,
            String targetWeight
    ) {}

    public record UpdateProfileRequest(
            String firstName,
            String lastName,
            String email,
            String phone,
            String goal,
            String weight,
            String height,
            String targetWeight
    ) {}

    public record ChangePasswordRequest(String currentPassword, String newPassword) {}

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@PathVariable String memberId) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();
        Member m = optMember.get();

        double latestWeight = store.metrics().findAll().stream()
                .filter(bm -> memberId.equals(bm.getMemberId()))
                .max(Comparator.comparing(BodyMetric::getRecordedDate))
                .map(BodyMetric::getWeightKg)
                .orElse(m.getTargetWeightKg());

        String heightM = m.getHeightMeters() > 0 ? String.valueOf(m.getHeightMeters()) : "";

        return ResponseEntity.ok(new ProfileView(
                m.getFirstName(),
                m.getLastName(),
                m.getEmail(),
                m.getPhoneNumber() != null ? m.getPhoneNumber() : "",
                m.getPrimaryGoal() != null ? m.getPrimaryGoal() : "",
                latestWeight > 0 ? String.valueOf(latestWeight) : "",
                heightM,
                m.getTargetWeightKg() > 0 ? String.valueOf(m.getTargetWeightKg()) : ""
        ));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@PathVariable String memberId, @RequestBody UpdateProfileRequest req) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();
        Member m = optMember.get();

        if (req.firstName() != null && !req.firstName().isBlank()) m.setFirstName(req.firstName().trim());
        if (req.lastName() != null && !req.lastName().isBlank()) m.setLastName(req.lastName().trim());
        if (req.email() != null && !req.email().isBlank()) m.setEmail(req.email().trim().toLowerCase());
        if (req.phone() != null) m.setPhoneNumber(req.phone().trim());
        if (req.goal() != null && !req.goal().isBlank()) m.setPrimaryGoal(req.goal().trim());

        if (req.height() != null && !req.height().isBlank()) {
            try {
                double h = Double.parseDouble(req.height().trim());
                m.setHeightMeters(h > 3.0 ? h / 100.0 : h);
            } catch (NumberFormatException ignored) {}
        }

        if (req.targetWeight() != null && !req.targetWeight().isBlank()) {
            try {
                m.setTargetWeightKg(Double.parseDouble(req.targetWeight().trim()));
            } catch (NumberFormatException ignored) {}
        }

        store.users().save(m);

        if (req.weight() != null && !req.weight().isBlank()) {
            try {
                double newWeight = Double.parseDouble(req.weight().trim());
                BodyMetric latest = store.metrics().findAll().stream()
                        .filter(bm -> memberId.equals(bm.getMemberId()))
                        .max(Comparator.comparing(BodyMetric::getRecordedDate))
                        .orElse(null);

                double fat = latest != null ? latest.getBodyFatPercent() : 18.0;
                double muscle = latest != null ? latest.getMuscleMassKg() : Math.round(newWeight * 0.45 * 10.0) / 10.0;
                store.metrics().save(new BodyMetric(
                        "BM-" + UUID.randomUUID().toString().substring(0, 8),
                        memberId,
                        m.getAssignedTrainerId(),
                        LocalDate.now(),
                        newWeight, fat, muscle, m.getHeightMeters(),
                        "Member profile weight update"
                ));
            } catch (NumberFormatException ignored) {}
        }

        return getProfile(memberId);
    }

    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@PathVariable String memberId, @RequestBody ChangePasswordRequest req) {
        var optMember = findMember(memberId);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();
        Member m = optMember.get();

        if (req.currentPassword() == null || !m.verifyPassword(req.currentPassword())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Current password is incorrect."));
        }
        if (req.newPassword() == null || req.newPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "New password must be at least 6 characters."));
        }

        m.setPassword(req.newPassword());
        store.users().save(m);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully."));
    }
}