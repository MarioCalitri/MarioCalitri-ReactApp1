// Import React hooks for side effects (useEffect) and component state (useState)
import { useEffect, useState } from "react";
// Load external component and theme styles
import "./App.css";

// Shape of a finished focus session stored in history
interface CompletedSession {
  id: number; // Unique timestamp identifier for list keys
  taskName: string; // Name of the task or fallback label
  durationSeconds: number; // Total seconds recorded during the session
}

export default function App() {
  // Tracks the text currently typed into the task name input box
  const [taskName, setTaskName] = useState<string>("");
  // Tracks how many seconds have elapsed in the active session
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  // Controls whether the timer interval is actively counting
  const [isRunning, setIsRunning] = useState<boolean>(false);
  // Stores all completed focus sessions (newest first)
  const [sessions, setSessions] = useState<CompletedSession[]>([]);

  // Start or stop a 1-second interval whenever `isRunning` changes
  useEffect(() => {
    // Do not start an interval if the timer is stopped/idle
    if (!isRunning) {
      return;
    }

    // Increment elapsedSeconds by 1 every 1000ms 
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prevSeconds) => prevSeconds + 1);
    }, 1000);

    // Clean up the interval on unmount or before `isRunning` changes again
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  // Begin tracking time for the current task
  const handleStart = () => {
    setIsRunning(true);
  };

  // Load a past task name back into the input and start a fresh timer session
  const handleRestartTask = (previousTaskName: string) => {
    setTaskName(previousTaskName);
    setElapsedSeconds(0);
    setIsRunning(true);
  };

  // Stop tracking, update an existing task's total time or add a new entry, and reset
  const handleStop = () => {
    // Pause the timer interval
    setIsRunning(false);

    // Trim whitespace; use fallback label if empty
    const trimmedTask = taskName.trim() || "Give me a name PLEASE!!😭";

    setSessions((prevSessions) => {
      // Check if this task already exists in completed sessions
      const existingIndex = prevSessions.findIndex(
        (session) => session.taskName.toLowerCase() === trimmedTask.toLowerCase()
      );

      // If found, add the newly elapsed seconds onto that original task entry
      if (existingIndex !== -1) {
        return prevSessions.map((session, index) =>
          index === existingIndex
            ? {
                ...session,
                durationSeconds: session.durationSeconds + elapsedSeconds,
              }
            : session
        );
      }

      // Otherwise, create and prepend a new session entry
      const completedSession: CompletedSession = {
        id: Date.now(),
        taskName: trimmedTask,
        durationSeconds: elapsedSeconds,
      };

      return [completedSession, ...prevSessions];
    });

    // Reset live timer and clear the task input
    setElapsedSeconds(0);
    setTaskName("");
  };

  // Decorative perimeter lights (yellow, green, blue, red)
  const topBottomBulbs = Array.from({ length: 24 }, (_, i) => i);
  const sideBulbs = Array.from({ length: 14 }, (_, i) => i);

  return (
    <main className="focus-tracker">
      <div className="lights-border" aria-hidden="true">
        <div className="lights-row lights-top">
          {topBottomBulbs.map((i) => (
            <span key={`top-${i}`} className="bulb" />
          ))}
        </div>
        <div className="lights-row lights-bottom">
          {topBottomBulbs.map((i) => (
            <span key={`bottom-${i}`} className="bulb" />
          ))}
        </div>
        <div className="lights-col lights-left">
          {sideBulbs.map((i) => (
            <span key={`left-${i}`} className="bulb" />
          ))}
        </div>
        <div className="lights-col lights-right">
          {sideBulbs.map((i) => (
            <span key={`right-${i}`} className="bulb" />
          ))}
        </div>
      </div>

      <h1>Holiday Season</h1>
      <h1>Focus Session Tracker</h1>

      {/* Task input and Start / Stop controls */}
      <div className="controls">
        <label htmlFor="task-input">Task Name</label>
        <input
          id="task-input"
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Click me, I dare you!!"
          disabled={isRunning}
        />

        <div className="button-group">
          <button type="button" onClick={handleStart} disabled={isRunning}>
            Start
          </button>
          <button type="button" onClick={handleStop} disabled={!isRunning}>
            Stop
          </button>
        </div>
      </div>

      {/* Live seconds counter */}
      <section className="timer-display" aria-live="polite">
        <h2>Elapsed Time</h2>
        <p>{elapsedSeconds}s</p>
      </section>

      {/* Completed sessions list */}
      <section className="session-history">
        <h2>Completed Sessions</h2>
        {sessions.length === 0 ? (
          <p>No completed sessions yet.</p>
        ) : (
          <ul>
            {sessions.map((session) => (
              <li key={session.id}>
                <span>
                  {session.taskName} — {session.durationSeconds}s
                </span>
                <button
                  type="button"
                  onClick={() => handleRestartTask(session.taskName)}
                  disabled={isRunning}
                >
                  Restart
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}