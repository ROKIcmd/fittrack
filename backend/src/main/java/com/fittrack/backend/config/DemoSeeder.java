package com.fittrack.backend.config;

import com.fittrack.backend.model.*;
import com.fittrack.backend.repository.DataStore;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;

@Component
public class DemoSeeder implements CommandLineRunner {

    static final String MEMBER_ID = "M-TEST-001";
    static final String MEMBER_EMAIL = "juan.cruz@test.co";
    static final String TRAINER_ID = "T-TEST-001";
    static final String TRAINER_EMAIL = "trainer.knowell@fittrack.com";

    @Override
    public void run(String... args) {
        DataStore store = DataStore.getInstance();

        seedTrainer(store);
        seedMember(store);
        seedMembership(store);
        seedSessions(store);
        seedMetrics(store);
        seedBilling(store);
        seedPlans(store);
        seedNotifications(store);
    }

    private void seedTrainer(DataStore store) {
        if (store.users().findByEmail(TRAINER_EMAIL).isPresent()) return;

        Trainer trainer = new Trainer(
                TRAINER_ID, "Knowell", "Lawas", TRAINER_EMAIL, "KnowellTrainer123",
                "BS Exercise Science", "Strength & Conditioning", 5,
                "Let's build your best self, one rep at a time."
        );
        store.users().save(trainer);
        System.out.println("[DemoSeeder] Seeded trainer " + TRAINER_EMAIL);
    }

    private void seedMember(DataStore store) {
        if (store.users().findByEmail(MEMBER_EMAIL).isPresent()) return;

        Member member = new Member(
                MEMBER_ID, "Juan", "Cruz", MEMBER_EMAIL, "MemberTest123",
                LocalDate.of(1995, 4, 12), "Male", "Build muscle",
                1.78, 75.0
        );
        member.setPhoneNumber("09171234567");
        member.setAssignedTrainerId(TRAINER_ID);
        store.users().save(member);
        System.out.println("[DemoSeeder] Seeded member " + MEMBER_EMAIL);
    }

    private void seedBilling(DataStore store) {
        boolean exists = store.billing().findAll().stream()
                .anyMatch(b -> MEMBER_ID.equals(b.getMemberId()));
        if (exists) return;
        BillingRecord r1 = new BillingRecord("B-TEST-001", MEMBER_ID, MembershipTier.GOLD, BillingCycle.MONTHLY, "48211093750214");
        r1.approve();
        store.billing().save(r1);
    }

    private void seedPlans(DataStore store) {
        if (store.plans().findWorkoutPlansByMember(MEMBER_ID).isEmpty()) {
            WorkoutPlan wp = new WorkoutPlan(
                    "WP-TEST-001", "Upper / Lower Hypertrophy", MEMBER_ID, TRAINER_ID,
                    "Chest, Shoulders & Legs", 4, LocalDate.now().minusDays(14), false, 4,
                    "Warm up 5-10 mins before lifting."
            );
            wp.addExercise(new Exercise("Bench press", "Push", "Push", 4, "8", 90, 40.0));
            wp.addExercise(new Exercise("Overhead press", "Push", "Push", 3, "10", 60, 25.0));
            wp.addExercise(new Exercise("Triceps pushdown", "Push", "Push", 3, "12", 60, 20.0));
            wp.addExercise(new Exercise("Squats", "Legs", "Legs", 5, "6", 120, 60.0));
            wp.addExercise(new Exercise("Romanian deadlift", "Legs", "Legs", 3, "8", 90, 50.0));
            wp.addExercise(new Exercise("Lat pulldown", "Pull", "Pull", 4, "10", 60, 35.0));
            wp.addExercise(new Exercise("Seated row", "Pull", "Pull", 3, "10", 60, 35.0));
            store.plans().save(wp);
        }

        if (store.plans().findDietPlansByMember(MEMBER_ID).isEmpty()) {
            DietPlan dp = new DietPlan(
                    "DP-TEST-001", "Muscle Gain Nutrition", MEMBER_ID, TRAINER_ID,
                    "Muscle gain", 4, LocalDate.now().minusDays(14), false,
                    2800, 175, 310, 75, 4.0, "High protein around training."
            );
            dp.addMeal("Breakfast", "Oatmeal, Whey & Banana");
            dp.addMeal("Pre-Workout", "Chicken Breast & Rice");
            dp.addMeal("Post-Workout", "Whey Isolate Shake");
            dp.addMeal("Dinner", "Grilled Salmon & Sweet Potato");
            store.plans().save(dp);
        }
    }

    private void seedNotifications(DataStore store) {
        if (!store.notifications().findByMemberId(MEMBER_ID).isEmpty()) return;
        store.notifications().save(new Notification(
                "N-TEST-001", MEMBER_ID, Notification.Type.METRICS_UPDATED,
                "Body metrics updated", "Trainer John logged your latest body stats.",
                java.time.LocalDateTime.now().minusDays(1)
        ));
    }

    private void seedMembership(DataStore store) {
        boolean exists = store.memberships().findAll().stream()
                .anyMatch(m -> MEMBER_ID.equals(m.getMemberId()));
        if (exists) return;

        // Started 20 days ago on a 30-day cycle, so 10 days remain
        LocalDate start = LocalDate.now().minusDays(20);
        store.memberships().save(
                new Membership("MS-TEST-001", MEMBER_ID, MembershipTier.GOLD, BillingCycle.MONTHLY, start)
        );
    }

    private void seedSessions(DataStore store) {
        LocalDate today = LocalDate.now();
        LocalTime time = LocalTime.of(18, 0);

        boolean hasHistory = store.sessions().findAll().stream()
                .anyMatch(s -> MEMBER_ID.equals(s.getMemberId()));
        if (!hasHistory) {
            addSession(store, "S-TEST-001", today.minusDays(1),  "Upper Body Push", TrainingSession.Status.COMPLETED, "Push", 6, 6, 40.0);
            addSession(store, "S-TEST-002", today.minusDays(3),  "Legs",            TrainingSession.Status.COMPLETED, "Legs", 6, 6, 60.0);
            addSession(store, "S-TEST-003", today.minusDays(5),  "Upper Body Push", TrainingSession.Status.RESCHEDULED, "Push", 0, 6, 0.0);
            addSession(store, "S-TEST-004", today.minusDays(7),  "Upper Body Push", TrainingSession.Status.COMPLETED, "Push", 6, 6, 40.0);
            addSession(store, "S-TEST-005", today.minusDays(9),  "Back & Core",     TrainingSession.Status.COMPLETED, "Pull", 5, 6, 35.0);
            addSession(store, "S-TEST-006", today.minusDays(12), "Legs",            TrainingSession.Status.NO_SHOW,   "Legs", 0, 6, 0.0);
        }

        boolean hasUpcoming = store.sessions().findAll().stream()
                .anyMatch(s -> MEMBER_ID.equals(s.getMemberId())
                        && s.getStatus() == TrainingSession.Status.SCHEDULED
                        && !s.getDate().isBefore(today));
        if (!hasUpcoming) {
            store.sessions().save(new TrainingSession(
                    "S-TEST-UP1", MEMBER_ID, TRAINER_ID, "Legs",
                    today.plusDays(2), time, 60,
                    TrainingSession.Status.SCHEDULED, "Legs", 0, 6, 0.0
            ));
            store.sessions().save(new TrainingSession(
                    "S-TEST-UP2", MEMBER_ID, TRAINER_ID, "Upper Body Push",
                    today.plusDays(4), time, 45,
                    TrainingSession.Status.SCHEDULED, "Push", 0, 6, 0.0
            ));
        }
    }

    private void addSession(DataStore store, String id, LocalDate date, String title,
                            TrainingSession.Status status, String category,
                            int done, int total, double load) {
        store.sessions().save(new TrainingSession(
                id, MEMBER_ID, TRAINER_ID, title, date, LocalTime.of(18, 0), 45,
                status, category, done, total, load
        ));
    }

    private void seedMetrics(DataStore store) {
        boolean exists = store.metrics().findAll().stream()
                .anyMatch(m -> MEMBER_ID.equals(m.getMemberId()));
        if (exists) return;

        LocalDate today = LocalDate.now();
        double height = 1.78;

        // Muscle mass (kg) per check-in: rises overall, with dips along the way
        double[] muscle = { 69.4, 70.6, 70.1, 71.5, 71.0, 72.3, 71.2, 72.8, 73.4, 72.9, 74.5 };
        double[] weight = { 76.4, 76.9, 76.2, 77.1, 76.6, 77.3, 76.5, 77.0, 77.4, 76.8, 78.4 };
        double[] fat    = { 17.0, 16.8, 16.9, 16.4, 16.5, 16.1, 16.3, 15.9, 15.7, 15.8, 15.2 };
        int[] daysAgo   = { 60, 52, 46, 40, 34, 28, 22, 16, 10, 5, 0 };

        for (int i = 0; i < muscle.length; i++) {
            String note = (i == muscle.length - 1) ? "Solid progress. Keep the protein up." : null;

            store.metrics().save(new BodyMetric(
                    "BM-TEST-" + (i + 1), MEMBER_ID, TRAINER_ID,
                    today.minusDays(daysAgo[i]),
                    weight[i], fat[i], muscle[i],
                    height, note
            ));
        }
    }
}