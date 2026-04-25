import LoginForm from "../components/auth/LoginForm";
import { FiBook } from "react-icons/fi";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-accent-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiBook className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-dark-50">Welcome Back</h1>
          <p className="text-dark-400 mt-1">
            Sign in to continue to AI Interactive Book
          </p>
        </div>

        {/* Form Card */}
        <div className="card">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}