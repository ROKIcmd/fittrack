import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RequireAuth({ role, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const actualRole = String(user.role || "").toUpperCase();
  const expectedRole = role ? String(role).toUpperCase() : null;

  if (expectedRole && actualRole !== expectedRole) {
    return (
      <Navigate
        to={actualRole === "TRAINER" ? "/trainer/dashboard" : "/member/dashboard"}
        replace
      />
    );
  }

  return children;
}
