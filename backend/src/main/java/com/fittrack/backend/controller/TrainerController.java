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
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(originPatterns = "*")
public class TrainerController {

    private final DataStore store = DataStore.getInstance();

    private List<Member> assignedMembers(String trainerId) {
        return store.users().findAllMembers().stream()
                .filter(m -> trainerId.equals(m.getAssignedTrainerId())
                        || (m.getAssignedTrainerId() == null && "T-TEST-001".equals(trainerId)))
                .toList();
    }

    private Optional<Trainer> findTrainer(String trainerId) {
        return store.users().findById(trainerId)
                .filter(u -> u instanceof Trainer)
                .map(u -> (Trainer) u);
    }

    private static int parseIntSafe(String raw, int fallback) {
        if (raw == null) return fallback;
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return fallback;
        try { return Integer.parseInt(digits); } catch (NumberFormatException e) { return fallback; }
    }

    private static double parseDoubleSafe(String raw, double fallback) {
        if (raw == null) return fallback;
        String cleaned = raw.replaceAll("[^0-9.]", "");
        if (cleaned.isEmpty()) return fallback;
        try { return Double.parseDouble(cleaned); } catch (NumberFormatException e) { return fallback; }
    }

    // ---------------- 1. TRAINER DASHBOARD ----------------

    public record TrainerProfileDto(String name, String role) {}
    public record StatTile(String label, int value, String note, String tone) {}
    public record ClientSummary(String id, String name, String goal, String workout, String diet, String nextSession) {}
    public record AttentionCard(int count, String title, String text, String cta, String to, String checkIn) {}
    public record TodaySessionItem(String id, String time, String client, String detail) {}
    public record RequestSummary(int count, String text, String to) {}
    public record TrainerDashboardResponse(
            TrainerProfileDto trainer,
            List<StatTile> stats,
            List<ClientSummary> clients,
            AttentionCard attention,
            String sessionsDate,
            List<TodaySessionItem> sessions,
            RequestSummary requests
    ) {}

    @GetMapping("/trainers/{trainerId}/dashboard")
    public ResponseEntity<?> dashboard(@PathVariable String trainerId) {
        Optional<Trainer> optTrainer = findTrainer(trainerId);
        if (optTrainer.isEmpty()) return ResponseEntity.notFound().build();
        Trainer trainer = optTrainer.get();

        LocalDate today = LocalDate.now();
        DateTimeFormatter tf = DateTimeFormatter.ofPattern("hh:mm a", Locale.US);
        DateTimeFormatter shortFmt = DateTimeFormatter.ofPattern("MMM d, h:mm a", Locale.US);

        List<Member> members = assignedMembers(trainerId);
        List<FitnessPlan> allPlans = store.plans().findAll();
        List<TrainingSession> allSessions = store.sessions().findAll();
        List<RescheduleRequest> pendingReqs = store.reschedules().findAll().stream()
                .filter(r -> r.getStatus() == RescheduleRequest.Status.PENDING)
                .filter(r -> r.getTrainerId() == null || trainerId.equals(r.getTrainerId()))
                .toList();

        List<ClientSummary> clients = new ArrayList<>();
        int activeWorkouts = 0;
        int activeDiets = 0;
        ClientSummary needsDiet = null;
        ClientSummary needsWorkout = null;

        for (Member m : members) {
            boolean hasWorkout = allPlans.stream()
                    .anyMatch(p -> p instanceof WorkoutPlan && m.getId().equals(p.getMemberId()) && !p.isDraft());
            boolean hasDiet = allPlans.stream()
                    .anyMatch(p -> p instanceof DietPlan && m.getId().equals(p.getMemberId()) && !p.isDraft());
            if (hasWorkout) activeWorkouts++;
            if (hasDiet) activeDiets++;

            String nextSessionStr = allSessions.stream()
                    .filter(s -> m.getId().equals(s.getMemberId()))
                    .filter(s -> s.getStatus() == TrainingSession.Status.SCHEDULED || s.getStatus() == TrainingSession.Status.RESCHEDULED)
                    .filter(s -> !s.getDate().isBefore(today))
                    .min(Comparator.comparing(TrainingSession::getDate).thenComparing(TrainingSession::getStartTime))
                    .map(s -> s.getDate().equals(today)
                            ? "Today, " + s.getStartTime().format(tf)
                            : LocalDateTime.of(s.getDate(), s.getStartTime()).format(shortFmt))
                    .orElse("No session scheduled");

            ClientSummary cs = new ClientSummary(
                    m.getId(),
                    m.getFullName(),
                    m.getPrimaryGoal() != null ? m.getPrimaryGoal() : "General fitness",
                    hasWorkout ? "active" : "not-set",
                    hasDiet ? "active" : "not-set",
                    nextSessionStr
            );
            clients.add(cs);
            if (!hasDiet && needsDiet == null) needsDiet = cs;
            if (!hasWorkout && needsWorkout == null) needsWorkout = cs;
        }

        List<TodaySessionItem> todaySessions = allSessions.stream()
                .filter(s -> trainerId.equals(s.getTrainerId()) || s.getTrainerId() == null)
                .filter(s -> today.equals(s.getDate()))
                .sorted(Comparator.comparing(TrainingSession::getStartTime))
                .map(s -> {
                    String clientName = store.users().findById(s.getMemberId()).map(User::getFullName).orElse("Member");
                    return new TodaySessionItem(
                            s.getId(),
                            s.getStartTime().format(tf),
                            clientName,
                            s.getTitle() + " · " + s.getDurationMinutes() + " min"
                    );
                })
                .toList();

        String nextTimeNote = todaySessions.isEmpty()
                ? "No sessions today"
                : "Next session at " + todaySessions.get(0).time();

        List<StatTile> stats = List.of(
                new StatTile("Active clients", clients.size(), "All clients on track", "muted"),
                new StatTile("Sessions today", todaySessions.size(), nextTimeNote, "muted"),
                new StatTile("Pending requests", pendingReqs.size(),
                        pendingReqs.isEmpty() ? "All caught up" : "Awaiting your review",
                        pendingReqs.isEmpty() ? "muted" : "warn"),
                new StatTile("Active plans", activeWorkouts + activeDiets,
                        activeWorkouts + " workout · " + activeDiets + " diet", "muted")
        );

        AttentionCard attention;
        if (needsDiet != null) {
            String first = needsDiet.name().split(" ")[0];
            attention = new AttentionCard(1, "Complete " + first + "’s nutrition plan",
                    "Add a diet plan before the next session.", "Create diet plan",
                    "/trainer/diet-plans", "Next check-in: " + needsDiet.nextSession());
        } else if (needsWorkout != null) {
            String first = needsWorkout.name().split(" ")[0];
            attention = new AttentionCard(1, "Complete " + first + "’s workout plan",
                    "Add a workout plan before the next session.", "Create workout plan",
                    "/trainer/workout-plans", "Next check-in: " + needsWorkout.nextSession());
        } else {
            attention = new AttentionCard(0, "You’re all caught up",
                    "Every client has an active workout and diet plan.", "View plans",
                    "/trainer/workout-plans", "");
        }

        String sessionsDate = today.format(DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy", Locale.US));
        RequestSummary reqSummary = new RequestSummary(
                pendingReqs.size(),
                pendingReqs.isEmpty() ? "No requests waiting for you." : "Review changes before your next session.",
                "/trainer/rescheduling"
        );

        return ResponseEntity.ok(new TrainerDashboardResponse(
                new TrainerProfileDto(trainer.getFullName(), "Personal trainer"),
                stats, clients, attention, sessionsDate, todaySessions, reqSummary
        ));
    }

    // ---------------- 2. TRAINER SCHEDULE & SESSION ATTENDANCE ----------------

    public record ScheduleSessionDto(
            String id,
            String trainerId,
            String memberId,
            String memberName,
            String title,
            String focus,
            LocalDate date,
            String startTime,
            int durationMinutes,
            String status,
            String note
    ) {}

    private ScheduleSessionDto toScheduleDto(TrainingSession s) {
        String memberName = store.users().findById(s.getMemberId())
                .map(User::getFullName)
                .orElse("Member");
        return new ScheduleSessionDto(
                s.getId(),
                s.getTrainerId(),
                s.getMemberId(),
                memberName,
                s.getTitle(),
                s.getRoutineCategory() != null ? s.getRoutineCategory() : "Personal training",
                s.getDate(),
                s.getStartTime().format(DateTimeFormatter.ofPattern("HH:mm:ss")),
                s.getDurationMinutes(),
                s.getStatus().name(),
                s.getStatus() == TrainingSession.Status.SCHEDULED ? "Awaiting acknowledgement" : null
        );
    }

    @GetMapping("/trainers/{trainerId}/schedule")
    public ResponseEntity<List<ScheduleSessionDto>> schedule(
            @PathVariable String trainerId,
            @RequestParam String weekStart
    ) {
        LocalDate start = LocalDate.parse(weekStart);
        LocalDate end = start.plusDays(6);

        List<ScheduleSessionDto> list = store.sessions().findAll().stream()
                .filter(s -> trainerId.equals(s.getTrainerId()) || s.getTrainerId() == null)
                .filter(s -> !s.getDate().isBefore(start) && !s.getDate().isAfter(end))
                .sorted(Comparator.comparing(TrainingSession::getDate).thenComparing(TrainingSession::getStartTime))
                .map(this::toScheduleDto)
                .toList();

        return ResponseEntity.ok(list);
    }

    @PostMapping("/sessions/{sessionId}/start")
    public ResponseEntity<?> startSession(@PathVariable String sessionId) {
        return updateSessionStatus(sessionId, TrainingSession.Status.STARTED, "Your trainer has started your session.");
    }

    @PostMapping("/sessions/{sessionId}/complete")
    public ResponseEntity<?> completeSession(@PathVariable String sessionId) {
        return updateSessionStatus(sessionId, TrainingSession.Status.COMPLETED, "Your session has been marked completed.");
    }

    @PostMapping("/sessions/{sessionId}/no-show")
    public ResponseEntity<?> markNoShow(@PathVariable String sessionId) {
        return updateSessionStatus(sessionId, TrainingSession.Status.NO_SHOW, "You were marked as no-show for this session.");
    }

    private ResponseEntity<?> updateSessionStatus(String sessionId, TrainingSession.Status target, String notifMsg) {
        var opt = store.sessions().findById(sessionId);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        TrainingSession s = opt.get();
        switch (target) {
            case STARTED -> s.start();
            case COMPLETED -> s.complete();
            case NO_SHOW -> s.markNoShow();
            default -> s.setStatus(target);
        }
        store.sessions().save(s);

        store.notifications().save(new Notification(
                "N-" + UUID.randomUUID().toString().substring(0, 8),
                s.getMemberId(),
                Notification.Type.SESSION_UPDATED,
                s.getTitle() + " (" + target.name().replace('_', ' ') + ")",
                notifMsg,
                LocalDateTime.now()
        ));

        return ResponseEntity.ok(toScheduleDto(s));
    }

    // ---------------- 3. WORKOUT PLANS ----------------

    public record ClientOption(String id, String name, String goal) {}
    public record ExerciseDto(String id, String name, String sets, String reps, String rest, String load) {}
    public record DayDto(String id, String label, List<ExerciseDto> exercises) {}
    public record WorkoutPlanDraftDto(
            String planId,
            String name,
            String clientId,
            String goal,
            String duration,
            String frequency,
            String startDate,
            String notes,
            String status,
            List<DayDto> days
    ) {}
    public record WorkoutPlansPageResponse(List<ClientOption> clients, List<WorkoutPlanDraftDto> plans) {}

    private WorkoutPlanDraftDto toWorkoutPlanDto(WorkoutPlan wp) {
        Map<String, List<ExerciseDto>> byDay = new LinkedHashMap<>();
        int idx = 1;
        for (Exercise e : wp.getExercises()) {
            String raw = e.getDayLabel() != null && !e.getDayLabel().isBlank() ? e.getDayLabel() : "Day 1";
            String label = switch (raw.toLowerCase()) {
                case "mon", "push" -> "Mon · Push";
                case "wed", "pull" -> "Wed · Pull";
                case "fri", "legs" -> "Fri · Legs";
                default -> raw;
            };
            byDay.computeIfAbsent(label, k -> new ArrayList<>()).add(new ExerciseDto(
                    "ex-" + (idx++),
                    e.getName(),
                    String.valueOf(e.getSets()),
                    e.getReps(),
                    e.getRestSeconds() + " sec",
                    e.getLoadKg() + " kg"
            ));
        }
        List<DayDto> days = byDay.isEmpty()
                ? List.of(new DayDto("day-1", "Day 1 — Full Body", List.of()))
                : byDay.entrySet().stream()
                .map(en -> new DayDto(en.getKey().toLowerCase().replaceAll("[^a-z0-9]+", "-"), en.getKey(), en.getValue()))
                .toList();
        return new WorkoutPlanDraftDto(
                wp.getId(),
                wp.getPlanName(),
                wp.getMemberId(),
                wp.getGoal(),
                wp.getDurationWeeks() + " weeks",
                wp.getDaysPerWeek() + " days / week",
                wp.getStartDate() != null ? wp.getStartDate().toString() : LocalDate.now().toString(),
                wp.getCoachingNotes() != null ? wp.getCoachingNotes() : "",
                wp.isDraft() ? "draft" : "assigned",
                days
        );
    }

    @GetMapping("/trainers/{trainerId}/workout-plans")
    public ResponseEntity<?> getWorkoutPlans(@PathVariable String trainerId) {
        List<ClientOption> clients = assignedMembers(trainerId).stream()
                .map(m -> new ClientOption(m.getId(), m.getFullName(), m.getPrimaryGoal() != null ? m.getPrimaryGoal() : "Muscle gain"))
                .toList();

        List<WorkoutPlanDraftDto> plans = store.plans().findAll().stream()
                .filter(p -> p instanceof WorkoutPlan)
                .map(p -> (WorkoutPlan) p)
                .filter(p -> trainerId.equals(p.getTrainerId()) || p.getTrainerId() == null)
                .map(this::toWorkoutPlanDto)
                .toList();

        return ResponseEntity.ok(new WorkoutPlansPageResponse(clients, plans));
    }

    @PostMapping("/trainers/{trainerId}/workout-plans")
    public ResponseEntity<?> saveWorkoutPlan(@PathVariable String trainerId, @RequestBody WorkoutPlanDraftDto req) {
        boolean isDraft = !("assigned".equalsIgnoreCase(req.status()) || "active".equalsIgnoreCase(req.status()));
        String id = (req.planId() != null && !req.planId().isBlank())
                ? req.planId()
                : "WP-" + UUID.randomUUID().toString().substring(0, 8);

        LocalDate startDate;
        try { startDate = LocalDate.parse(req.startDate()); } catch (Exception e) { startDate = LocalDate.now(); }

        WorkoutPlan wp = new WorkoutPlan(
                id,
                req.name().trim(),
                req.clientId(),
                trainerId,
                req.goal(),
                parseIntSafe(req.duration(), 4),
                startDate,
                isDraft,
                parseIntSafe(req.frequency(), 3),
                req.notes()
        );

        if (req.days() != null) {
            for (DayDto day : req.days()) {
                if (day.exercises() == null) continue;
                String labelOrId = ((day.label() != null ? day.label() : "") + " " + (day.id() != null ? day.id() : "")).toLowerCase();
                String cat = labelOrId.contains("pull") || labelOrId.contains("wed") ? "Pull"
                        : (labelOrId.contains("leg") || labelOrId.contains("fri") ? "Legs" : "Push");
                String dayLabel = (day.label() != null && !day.label().isBlank()) ? day.label().trim() : day.id();
                for (ExerciseDto ex : day.exercises()) {
                    if (ex.name() == null || ex.name().isBlank()) continue;
                    wp.addExercise(new Exercise(
                            ex.name().trim(),
                            dayLabel,
                            cat,
                            parseIntSafe(ex.sets(), 3),
                            ex.reps() != null && !ex.reps().isBlank() ? ex.reps().trim() : "10",
                            parseIntSafe(ex.rest(), 60),
                            parseDoubleSafe(ex.load(), 0.0)
                    ));
                }
            }
        }

        store.plans().save(wp);

        if (!isDraft && req.clientId() != null && !req.clientId().isBlank()) {
            store.notifications().save(new Notification(
                    "N-" + UUID.randomUUID().toString().substring(0, 8),
                    req.clientId(),
                    Notification.Type.SESSION_UPDATED,
                    "New workout plan assigned",
                    "Your trainer assigned \"" + wp.getPlanName() + "\".",
                    LocalDateTime.now()
            ));
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(toWorkoutPlanDto(wp));
    }

    // ---------------- 4. DIET PLANS ----------------

    public record MealRowDto(String id, String name, String time, String food, String portion, String kcal) {}
    public record MacroDto(String kcal, String protein, String carbs, String fats) {}
    public record DietPlanDraftDto(
            String planId,
            String name,
            String clientId,
            String goal,
            String duration,
            String preference,
            String startDate,
            String waterL,
            String status,
            MacroDto macros,
            List<MealRowDto> meals
    ) {}
    public record DietPlansPageResponse(List<ClientOption> clients, List<DietPlanDraftDto> plans) {}

    private DietPlanDraftDto toDietPlanDto(DietPlan dp) {
        List<MealRowDto> meals = new ArrayList<>();
        int idx = 1;
        for (DietPlan.Meal m : dp.getMeals()) {
            meals.add(new MealRowDto("ml-" + (idx++), m.getLabel(), "", m.getItems(), "", ""));
        }
        return new DietPlanDraftDto(
                dp.getId(),
                dp.getPlanName(),
                dp.getMemberId(),
                dp.getGoal(),
                dp.getDurationWeeks() + " weeks",
                dp.getDietaryNotes() != null && !dp.getDietaryNotes().isBlank() ? dp.getDietaryNotes() : "No restrictions",
                dp.getStartDate() != null ? dp.getStartDate().toString() : LocalDate.now().toString(),
                String.valueOf(dp.getDailyWaterLiters()),
                dp.isDraft() ? "draft" : "assigned",
                new MacroDto(
                        String.valueOf(dp.getDailyEnergyKcal()),
                        String.valueOf(dp.getProteinGrams()),
                        String.valueOf(dp.getCarbsGrams()),
                        String.valueOf(dp.getFatsGrams())
                ),
                meals
        );
    }

    @GetMapping("/trainers/{trainerId}/diet-plans")
    public ResponseEntity<?> getDietPlans(@PathVariable String trainerId) {
        List<ClientOption> clients = assignedMembers(trainerId).stream()
                .map(m -> new ClientOption(m.getId(), m.getFullName(), m.getPrimaryGoal() != null ? m.getPrimaryGoal() : "General fitness"))
                .toList();

        List<DietPlanDraftDto> plans = store.plans().findAll().stream()
                .filter(p -> p instanceof DietPlan)
                .map(p -> (DietPlan) p)
                .filter(p -> trainerId.equals(p.getTrainerId()) || p.getTrainerId() == null)
                .map(this::toDietPlanDto)
                .toList();

        return ResponseEntity.ok(new DietPlansPageResponse(clients, plans));
    }

    @PostMapping("/trainers/{trainerId}/diet-plans")
    public ResponseEntity<?> saveDietPlan(@PathVariable String trainerId, @RequestBody DietPlanDraftDto req) {
        boolean isDraft = !("assigned".equalsIgnoreCase(req.status()) || "active".equalsIgnoreCase(req.status()));
        String id = (req.planId() != null && !req.planId().isBlank())
                ? req.planId()
                : "DP-" + UUID.randomUUID().toString().substring(0, 8);

        LocalDate startDate;
        try { startDate = LocalDate.parse(req.startDate()); } catch (Exception e) { startDate = LocalDate.now(); }

        MacroDto m = req.macros() != null ? req.macros() : new MacroDto("2200", "140", "250", "65");
        DietPlan dp = new DietPlan(
                id,
                req.name().trim(),
                req.clientId(),
                trainerId,
                req.goal(),
                parseIntSafe(req.duration(), 4),
                startDate,
                isDraft,
                parseIntSafe(m.kcal(), 2200),
                parseIntSafe(m.protein(), 140),
                parseIntSafe(m.carbs(), 250),
                parseIntSafe(m.fats(), 65),
                parseDoubleSafe(req.waterL(), 2.5),
                req.preference()
        );

        if (req.meals() != null) {
            for (MealRowDto row : req.meals()) {
                if (row.food() == null || row.food().isBlank()) continue;
                String label = (row.name() != null && !row.name().isBlank()) ? row.name().trim() : "Meal";
                String items = row.food().trim()
                        + (row.portion() != null && !row.portion().isBlank() ? " (" + row.portion().trim() + ")" : "");
                dp.addMeal(label, items);
            }
        }

        store.plans().save(dp);

        if (!isDraft && req.clientId() != null && !req.clientId().isBlank()) {
            store.notifications().save(new Notification(
                    "N-" + UUID.randomUUID().toString().substring(0, 8),
                    req.clientId(),
                    Notification.Type.SESSION_UPDATED,
                    "New diet plan assigned",
                    "Your trainer assigned \"" + dp.getPlanName() + "\".",
                    LocalDateTime.now()
            ));
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(toDietPlanDto(dp));
    }

    // ---------------- 5. RESCHEDULING ----------------

    public record TrainerRescheduleItem(
            String id,
            String clientId,
            String clientName,
            String title,
            int minutes,
            String status,
            long receivedMin,
            String from,
            String to,
            String reason,
            String reply
    ) {}
    public record RespondRescheduleRequest(String status, String reply, String suggestion) {}

    private TrainerRescheduleItem toTrainerRescheduleItem(RescheduleRequest r) {
        String clientName = store.users().findById(r.getMemberId()).map(User::getFullName).orElse("Member");
        TrainingSession session = store.sessions().findById(r.getSessionId()).orElse(null);
        String title = session != null ? session.getTitle() : "Training Session";
        int minutes = session != null ? session.getDurationMinutes() : 60;
        String fromIso = session != null
                ? session.getDate() + "T" + session.getStartTime().toString().substring(0, 5)
                : r.getRequestedDate() + "T" + r.getRequestedTime().toString().substring(0, 5);
        String toIso = r.getRequestedDate() + "T" + r.getRequestedTime().toString().substring(0, 5);
        long minsAgo = Math.max(1, ChronoUnit.MINUTES.between(r.getCreatedAt(), LocalDateTime.now()));

        String statusStr = r.getStatus().name().toLowerCase();
        if (r.getStatus() == RescheduleRequest.Status.DECLINED
                && r.getTrainerReply() != null
                && r.getTrainerReply().startsWith("[SUGGESTED]")) {
            statusStr = "suggested";
        }

        return new TrainerRescheduleItem(
                r.getId(), r.getMemberId(), clientName, title, minutes,
                statusStr, minsAgo, fromIso, toIso,
                r.getReason() != null ? r.getReason() : "",
                r.getTrainerReply() != null ? r.getTrainerReply().replace("[SUGGESTED] ", "") : ""
        );
    }

    @GetMapping("/trainers/{trainerId}/reschedules")
    public ResponseEntity<List<TrainerRescheduleItem>> getReschedules(@PathVariable String trainerId) {
        List<TrainerRescheduleItem> list = store.reschedules().findAll().stream()
                .filter(r -> trainerId.equals(r.getTrainerId()) || r.getTrainerId() == null)
                .sorted(Comparator.comparing(RescheduleRequest::getCreatedAt).reversed())
                .map(this::toTrainerRescheduleItem)
                .toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/trainers/{trainerId}/reschedules/{requestId}/respond")
    public ResponseEntity<?> respondReschedule(
            @PathVariable String trainerId,
            @PathVariable String requestId,
            @RequestBody RespondRescheduleRequest body
    ) {
        var opt = store.reschedules().findById(requestId);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        RescheduleRequest r = opt.get();
        String action = body.status() != null ? body.status().toLowerCase() : "declined";
        String reply = body.reply() != null ? body.reply().trim() : "";

        if ("approved".equals(action)) {
            r.approve(reply);
            store.reschedules().save(r);

            store.sessions().findById(r.getSessionId()).ifPresent(s -> {
                s.reschedule(r.getRequestedDate(), r.getRequestedTime());
                store.sessions().save(s);
            });

            store.notifications().save(new Notification(
                    "N-" + UUID.randomUUID().toString().substring(0, 8),
                    r.getMemberId(),
                    Notification.Type.RESCHEDULE_APPROVED,
                    "Reschedule approved",
                    "Your session was moved to " + r.getRequestedDate() + " at " + r.getRequestedTime() + ".",
                    LocalDateTime.now()
            ));
        } else if ("suggested".equals(action)) {
            String note = "[SUGGESTED] " + (body.suggestion() != null ? body.suggestion() : "")
                    + (reply.isEmpty() ? "" : " — " + reply);
            r.decline(note);
            store.reschedules().save(r);

            store.notifications().save(new Notification(
                    "N-" + UUID.randomUUID().toString().substring(0, 8),
                    r.getMemberId(),
                    Notification.Type.RESCHEDULE_DECLINED,
                    "Alternative time suggested",
                    "Your trainer suggested " + body.suggestion() + ".",
                    LocalDateTime.now()
            ));
        } else {
            r.decline(reply);
            store.reschedules().save(r);

            store.notifications().save(new Notification(
                    "N-" + UUID.randomUUID().toString().substring(0, 8),
                    r.getMemberId(),
                    Notification.Type.RESCHEDULE_DECLINED,
                    "Reschedule declined",
                    reply.isEmpty() ? "Your reschedule request was declined." : reply,
                    LocalDateTime.now()
            ));
        }

        return ResponseEntity.ok(toTrainerRescheduleItem(r));
    }

    // ---------------- 6. BODY METRICS ----------------

    public record MetricClientInfo(String id, String name, String goal, Double heightM, Double targetKg) {}
    public record ChartPoint(int x, double y, String label) {}
    public record MetricHistoryRow(String id, String date, String weight, String fat, String muscle, String bmi, String note) {}
    public record ClientMetricsBundle(List<ChartPoint> chart, List<MetricHistoryRow> history) {}
    public record TrainerBodyMetricsResponse(List<MetricClientInfo> clients, Map<String, ClientMetricsBundle> metrics) {}
    public record SaveBodyMetricRequest(double weight, double fat, double muscle, double bmi, String notes) {}

    @GetMapping("/trainers/{trainerId}/body-metrics")
    public ResponseEntity<?> getBodyMetrics(@PathVariable String trainerId) {
        List<Member> members = assignedMembers(trainerId);
        List<BodyMetric> allMetrics = store.metrics().findAll();
        DateTimeFormatter df = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US);
        DateTimeFormatter shortDf = DateTimeFormatter.ofPattern("MMM d", Locale.US);

        List<MetricClientInfo> clientList = new ArrayList<>();
        Map<String, ClientMetricsBundle> metricMap = new LinkedHashMap<>();

        for (Member m : members) {
            clientList.add(new MetricClientInfo(
                    m.getId(),
                    m.getFullName(),
                    m.getPrimaryGoal() != null ? m.getPrimaryGoal() : "General fitness",
                    m.getHeightMeters() > 0 ? m.getHeightMeters() : null,
                    m.getTargetWeightKg() > 0 ? m.getTargetWeightKg() : null
            ));

            List<BodyMetric> sortedAsc = allMetrics.stream()
                    .filter(bm -> m.getId().equals(bm.getMemberId()))
                    .sorted(Comparator.comparing(BodyMetric::getRecordedDate))
                    .toList();

            List<ChartPoint> chart = new ArrayList<>();
            for (int i = 0; i < sortedAsc.size(); i++) {
                BodyMetric bm = sortedAsc.get(i);
                chart.add(new ChartPoint(i + 1, bm.getMuscleMassKg(), bm.getRecordedDate().format(shortDf)));
            }

            List<MetricHistoryRow> history = new ArrayList<>();
            for (int i = sortedAsc.size() - 1; i >= 0; i--) {
                BodyMetric bm = sortedAsc.get(i);
                history.add(new MetricHistoryRow(
                        bm.getId(),
                        bm.getRecordedDate().format(df),
                        String.valueOf(bm.getWeightKg()),
                        String.valueOf(bm.getBodyFatPercent()),
                        String.valueOf(bm.getMuscleMassKg()),
                        String.valueOf(bm.getBmi()),
                        bm.getTrainerNote() != null && !bm.getTrainerNote().isBlank() ? bm.getTrainerNote() : "—"
                ));
            }

            metricMap.put(m.getId(), new ClientMetricsBundle(chart, history));
        }

        return ResponseEntity.ok(new TrainerBodyMetricsResponse(clientList, metricMap));
    }

    @PostMapping("/trainers/{trainerId}/clients/{memberId}/metrics")
    public ResponseEntity<?> addBodyMetric(
            @PathVariable String trainerId,
            @PathVariable String memberId,
            @RequestBody SaveBodyMetricRequest req
    ) {
        var optMember = store.users().findById(memberId)
                .filter(u -> u instanceof Member)
                .map(u -> (Member) u);
        if (optMember.isEmpty()) return ResponseEntity.notFound().build();

        Member m = optMember.get();
        double heightM = m.getHeightMeters() > 0 ? m.getHeightMeters()
                : (req.bmi() > 0 ? Math.sqrt(req.weight() / req.bmi()) : 1.75);

        BodyMetric bm = new BodyMetric(
                "BM-" + UUID.randomUUID().toString().substring(0, 8),
                memberId,
                trainerId,
                LocalDate.now(),
                req.weight(),
                req.fat(),
                req.muscle(),
                heightM,
                req.notes() != null && !req.notes().isBlank() ? req.notes().trim() : "Trainer body metric check-in"
        );
        store.metrics().save(bm);

        store.notifications().save(new Notification(
                "N-" + UUID.randomUUID().toString().substring(0, 8),
                memberId,
                Notification.Type.METRICS_UPDATED,
                "Body metrics updated",
                "New check-in recorded: " + req.weight() + " kg, " + req.muscle() + " kg muscle.",
                LocalDateTime.now()
        ));

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", bm.getId()));
    }
}