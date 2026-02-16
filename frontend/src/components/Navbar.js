import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <div>
      <div className="links-container">
        <Link className="link-item" to="/">
          Events
        </Link>
        <Link className="link-item" to="/login">
          Login
        </Link>
        <Link className="link-item" to="/register">
          Register
        </Link>
        <Link className="link-item" to="/dashboard">
          Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Navbar;
