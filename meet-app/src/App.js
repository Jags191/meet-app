import React, { useEffect, useState } from "react";

const CLIENT_ID = "846813971377-q2jtr7k9lo97g3jqs7n82d1k6ioi5nlp.apps.googleusercontent.com";

function App() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    window.onload = () => {
      window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: "https://www.googleapis.com/auth/calendar.events",
        callback: (response) => {
          if (response.access_token) {
            setToken(response.access_token);
          }
        },
      });
    };
  }, []);

  const handleLogin = () => {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: "https://www.googleapis.com/auth/calendar.events",
      callback: (response) => {
        if (response.access_token) {
          setToken(response.access_token);
        }
      },
    });

    tokenClient.requestAccessToken();
  };

  const createMeeting = async () => {
    if (!token) return alert("Login first");

    const event = {
      summary: "Demo Meeting",
      start: {
        dateTime: new Date().toISOString(),
        timeZone: "Asia/Kolkata",
      },
      end: {
        dateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        timeZone: "Asia/Kolkata",
      },
      conferenceData: {
        createRequest: {
          requestId: Math.random().toString(36),
        },
      },
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      }
    );

    const data = await response.json();

    if (data.hangoutLink) {
      alert("Meet Link: " + data.hangoutLink);
    } else {
      console.log(data);
      alert("Error creating meeting");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Google Meet Scheduler</h1>
      <button onClick={handleLogin}>Login with Google</button>
      <br /><br />
      <button onClick={createMeeting}>Schedule Meeting</button>
    </div>
  );
}

export default App;