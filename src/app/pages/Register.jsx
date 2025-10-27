import RegisterForm from "../components/forms/RegisterForm";
import bgImage from "../../assets/website-forms-bg.jpg"; // ✅ import background

export default function Register() {
  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="flex-grow flex items-center justify-center px-4">
        <RegisterForm />
      </div>
    </div>
  );
}
