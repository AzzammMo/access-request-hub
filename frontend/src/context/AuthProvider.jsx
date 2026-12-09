
import {
  useEffect,
  useState,
  useCallback,
} from "react";

import AuthContext from "./AuthContext";
import { userApi } from "../services/api";

const DEFAULT_USER_EMAIL = "alice@example.local";

function validateUser(user) {
  return (
    user &&
    Number.isInteger(user.id) &&
    typeof user.email === "string" &&
    typeof user.fullName === "string" &&
    typeof user.role === "string"
  );
}

function validateApiResponse(response, endpoint) {
  const body = response?.data;

  console.log(`[AUTH] ${endpoint} response:`, {
    status: response?.status,
    contentType: response?.headers?.["content-type"],
    data: body,
  });

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error(
      `${endpoint}: API did not return a valid JSON object.`
    );
  }

  if (body.success !== true) {
    throw new Error(
      body.message || `${endpoint}: API request failed.`
    );
  }

  return body;
}

function getErrorMessage(error) {
  if (error.response) {
    const data = error.response.data;

    if (typeof data === "object" && data !== null) {
      return (
        data.message ||
        data.title ||
        `API request failed with HTTP ${error.response.status}.`
      );
    }

    return `API returned HTTP ${error.response.status}: ${
      typeof data === "string" ? data : "Unknown response"
    }`;
  }

  return error.message || "Unable to connect to backend.";
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const loadCurrentUser = useCallback(async (email) => {
    if (!email) {
      throw new Error("Demo user email is required.");
    }

    localStorage.setItem("demoUserEmail", email);

    const response = await userApi.getCurrentUser();

    const body = validateApiResponse(response, "/api/me");

    if (!validateUser(body.data)) {
      throw new Error("Invalid user data returned by /api/me.");
    }

    if (body.data.email !== email) {
      throw new Error("Authenticated user does not match selected user.");
    }

    return body.data;
  }, []);

  const switchUser = useCallback(async (email) => {
    const selectedUser = users.find(
      (user) => user.email === email
    );

    if (!selectedUser) {
      setAuthError("Selected demo user was not found.");
      return null;
    }

    const previousEmail = localStorage.getItem("demoUserEmail");

    setLoading(true);
    setAuthError("");

    try {
      const user = await loadCurrentUser(email);

      setCurrentUser(user);

      return user;
    } catch (error) {
      console.error("[AUTH] Switch user failed:", error);

      if (previousEmail) {
        localStorage.setItem("demoUserEmail", previousEmail);
      } else {
        localStorage.removeItem("demoUserEmail");
      }

      setAuthError(getErrorMessage(error));

      return null;
    } finally {
      setLoading(false);
    }
  }, [users, loadCurrentUser]);

  const initialize = useCallback(async (signal) => {
    try {
      setLoading(true);
      setAuthError("");

      console.info("[AUTH] Loading demo users...");

      const response = await userApi.getUsers();

      if (signal.aborted) return;

      const body = validateApiResponse(response, "/api/users");

      if (!Array.isArray(body.data) || body.data.length === 0) {
        throw new Error("No demo users found.");
      }

      if (!body.data.every(validateUser)) {
        throw new Error("One or more demo user records are invalid.");
      }

      setUsers(body.data);

      console.info("[AUTH] Loaded users:", body.data.length);

      const savedEmail = localStorage.getItem("demoUserEmail");

      const selectedUser =
        body.data.find(user => user.email === savedEmail) ||
        body.data.find(user => user.email === DEFAULT_USER_EMAIL) ||
        body.data[0];

      const user = await loadCurrentUser(selectedUser.email);

      if (signal.aborted) return;

      setCurrentUser(user);

      console.info("[AUTH] Current user:", user);
    } catch (error) {
      if (signal.aborted) return;

      console.error("[AUTH] Initialization failed:", error);

      setCurrentUser(null);
      setAuthError(getErrorMessage(error));
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [loadCurrentUser]);

  useEffect(() => {
    const controller = new AbortController();

    initialize(controller.signal);

    return () => {
      controller.abort();
    };
  }, [initialize]);

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        loading,
        authError,
        switchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
