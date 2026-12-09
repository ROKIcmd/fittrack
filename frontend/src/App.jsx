import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { MembershipProvider } from "./context/MembershipContext";
import RequireAuth from "./components/auth/RequireAuth";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/Auth/LoginPage";
import RegisterPage from "./pages/Auth/RegisterPage";
import RegisterDetailsPage from "./pages/Auth/RegisterDetailsPage";

import MemberDashboard from "./pages/member/MemberDashboard";
import MembershipPage from "./pages/member/MembershipPage";
import PaymentPage from "./pages/member/PaymentPage";
import TrainerDetailsPage from "./pages/member/TrainerDetailsPage";
import WorkoutPlanPage from "./pages/member/WorkoutPlanPage";
import WorkoutLogPage from "./pages/member/WorkoutLogPage";
import ProgressPage from "./pages/member/ProgressPage";
import ProfilePage from "./pages/member/ProfilePage";

import TrainerDashboard from "./pages/Trainer/TrainerDashboard";
import TrainerSchedulePage from "./pages/Trainer/TrainerSchedulePage";
import TrainerWorkoutPlans from "./pages/Trainer/TrainerWorkoutPlans";
import TrainerDietPlans from "./pages/Trainer/TrainerDietPlans";
import TrainerRescheduling from "./pages/Trainer/TrainerRescheduling";
import TrainerBodyMetrics from "./pages/Trainer/TrainerBodyMetrics";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MembershipProvider>
          <Routes>
            {/* Public Landing & Auth */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/details" element={<RegisterDetailsPage />} />

            {/* Member Workspace */}
            <Route
              path="/member/dashboard"
              element={
                <RequireAuth role="MEMBER">
                  <MemberDashboard />
                </RequireAuth>
              }
            />
            <Route
              path="/member/membership"
              element={
                <RequireAuth role="MEMBER">
                  <MembershipPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/payment"
              element={
                <RequireAuth role="MEMBER">
                  <PaymentPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/trainer"
              element={
                <RequireAuth role="MEMBER">
                  <TrainerDetailsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/workout-plan"
              element={
                <RequireAuth role="MEMBER">
                  <WorkoutPlanPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/workout-log"
              element={
                <RequireAuth role="MEMBER">
                  <WorkoutLogPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/progress"
              element={
                <RequireAuth role="MEMBER">
                  <ProgressPage />
                </RequireAuth>
              }
            />
            <Route
              path="/member/profile"
              element={
                <RequireAuth role="MEMBER">
                  <ProfilePage />
                </RequireAuth>
              }
            />

            {/* Trainer Workspace */}
            <Route
              path="/trainer/dashboard"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerDashboard />
                </RequireAuth>
              }
            />
            <Route
              path="/trainer/schedule"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerSchedulePage />
                </RequireAuth>
              }
            />
            <Route
              path="/trainer/workout-plans"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerWorkoutPlans />
                </RequireAuth>
              }
            />
            <Route
              path="/trainer/diet-plans"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerDietPlans />
                </RequireAuth>
              }
            />
            <Route
              path="/trainer/rescheduling"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerRescheduling />
                </RequireAuth>
              }
            />
            <Route
              path="/trainer/body-metrics"
              element={
                <RequireAuth role="TRAINER">
                  <TrainerBodyMetrics />
                </RequireAuth>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MembershipProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
