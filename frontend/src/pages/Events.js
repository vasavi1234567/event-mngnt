import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Fetch Events
  const fetchEvents = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:5000/api/events`,
        {
          params: { search }, // ✅ safer way
        }
      );

      setEvents(res.data);
    } catch (error) {
      console.error("Fetch Events Error:", error);

      if (error.response?.status === 500) {
        alert("Server error. Check backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line
  }, []);

  // Register Event
  const registerEvent = async (id) => {
    try {
      if (!token) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      await axios.post(
        `http://localhost:5000/api/events/${id}/register`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Registered Successfully!");
      fetchEvents();
    } catch (error) {
      console.error("Register Error:", error);

      if (error.response?.status === 401) {
        alert("Unauthorized. Login again.");
        navigate("/login");
      }

      if (error.response?.status === 500) {
        alert("Server error while registering.");
      }
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>All Events</h2>

      <input
        placeholder="Search events"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ padding: "5px", marginRight: "10px" }}
      />

      <button onClick={fetchEvents}>Search</button>

      {loading && <p>Loading...</p>}

      {events.length === 0 && !loading && <p>No Events Found</p>}

      {events.map((event) => (
        <div
          key={event._id}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "6px",
          }}
        >
          <h3>{event.name}</h3>
          <p>{event.location}</p>
          <p>Seats: {event.availableSeats}</p>

          {token && (
            <button
              onClick={() => registerEvent(event._id)}
              style={{
                backgroundColor: "green",
                color: "white",
                border: "none",
                padding: "5px 10px",
                cursor: "pointer",
                borderRadius: "4px",
              }}
            >
              Register
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default Events;
