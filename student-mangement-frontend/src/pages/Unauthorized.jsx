import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import "../styles/unauthorized.css";

const Unauthorized = () => {
  return (
    <div className="unauthorized-container">
      <div className="unauthorized-card">
        <div className="unauthorized-icon">
          <ShieldAlert size={48} />
        </div>

        <h1>403</h1>
        <h2>Access Denied</h2>

        <p>
          You don't have permission to access this page.
          Please contact your administrator.
        </p>

        <Link to="/" className="unauthorized-button">
          <ArrowLeft size={17} />
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;