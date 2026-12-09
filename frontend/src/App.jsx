
import { useEffect, useState } from "react";
import api from "./api/axios";
import "./App.css";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [dbStatus, setDbStatus] = useState("Checking...");

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await api.get("/health");

        setApiStatus(response.data.message);

        const databaseResponse = await api.get(
          "/health/database"
        );

        setDbStatus(databaseResponse.data.message);

      } catch (error) {
        console.error("Connection error:", error);

        setApiStatus("API connection failed.");

        setDbStatus(
          error.response?.data?.message ||
          "Database connection failed."
        );
      }
    };

    checkConnection();
  }, []);

  return (
    <main className="container">
      <section className="card">
        <h1>Access Request Hub</h1>

        <p className="subtitle">
          Enterprise Access Management System
        </p>

        <div className="status-item">
          <span>Backend API</span>
          <strong>{apiStatus}</strong>
        </div>

        <div className="status-item">
          <span>MySQL Database</span>
          <strong>{dbStatus}</strong>
        </div>

        <div className="footer">
          Development Environment · React + ASP.NET Core
        </div>
      </section>
    </main>
  );
}

export default App;
