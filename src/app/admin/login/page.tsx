import { Brand } from "@/components/brand";
import { AdminForm } from "@/components/admin-form";
import { login } from "../actions";

export default function Login() {
  return (
    <div className="login">
      <Brand />
      <h2 style={{ margin: "16px 0" }}>Admin sign in</h2>
      <AdminForm action={login} label="Sign in">
        <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
      </AdminForm>
    </div>
  );
}
