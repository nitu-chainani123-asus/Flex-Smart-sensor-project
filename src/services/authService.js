
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const roleEndpoints = {
  user: {
    login: "/api/patients/login",
    signup: "/api/patients/register",
  },
  admin: {
    login: "/api/admins/login",
  },
  physiotherapist: {
    login: "/api/physiotherapists/login",
    signup: "/api/physiotherapists/register",
  },
};

export async function authenticate({ role, mode, full_name, email, password }) {
  const endpoint = roleEndpoints[role]?.[mode];

  if (!endpoint) {
    throw new Error("This account action is not available.");
  }

  const payload =
    mode === "signup"
      ? { full_name: full_name.trim(), email: email.trim(), password }
      : { email: email.trim(), password };

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Cannot connect to SmartFlex server. Check whether the backend is running."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Authentication failed.");
  }

  return data;
}
