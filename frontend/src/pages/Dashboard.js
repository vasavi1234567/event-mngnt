import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [data, setData] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchMyEvents = async () => {
    try {
      if (!token) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      const res = await axios.get(
        "http://localhost:5000/api/dashboard/my-events",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setData(res.data);
    } catch (error) {
      console.error("Error fetching events:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
    // eslint-disable-next-line
  }, []);

  const cancelEvent = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/events/${id}/cancel`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Event Cancelled Successfully!");
      fetchMyEvents();
    } catch (error) {
      console.error("Error cancelling event:", error);

      if (error.response?.status === 401) {
        alert("Unauthorized. Please login again.");
        navigate("/login");
      }
    }
  };

  if (loading) return <h3>Loading...</h3>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Upcoming Events</h2>

      {data.upcoming.length === 0 && <p>No Upcoming Events</p>}

      {data.upcoming.map((item) => (
        <div
          key={item._id}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "6px",
          }}
        >
          <p>
            <strong>{item.event?.name}</strong>
          </p>
          <button
            onClick={() => cancelEvent(item.event._id)}
            style={{
              backgroundColor: "red",
              color: "white",
              border: "none",
              padding: "5px 10px",
              cursor: "pointer",
              borderRadius: "4px",
            }}
          >
            Cancel
          </button>
        </div>
      ))}

      <h2 style={{ marginTop: "30px" }}>Past Events</h2>

      {data.past.length === 0 && <p>No Past Events</p>}

      {data.past.map((item) => (
        <div
          key={item._id}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "6px",
          }}
        >
          {item.event?.name}
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
