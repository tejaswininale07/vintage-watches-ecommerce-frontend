import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import authService from "../services/authService";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!currentUser?.token) {
          navigate("/login");
          return;
        }
        console.log("Token",currentUser.token);

        const data = await authService.getProfile(currentUser.token);
        console.log("DATA IS",data);

        setEmail(data.email || "");
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError(null);

    try {
      const response = await authService.updateProfile({ email }, currentUser.token);
      if (response.success) {
        setMessage("Email updated successfully!");
      } else {
        setError(response.message || "Update failed.");
      }
    } catch (err) {
      console.error("Update error:", err);
      setError(err.message || "Failed to update email.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5 text-center">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="edit-profile-page">
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow-lg">
              <div className="card-body">
                <h2 className="card-title text-center mb-4">Edit Email</h2>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3 form-group">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="d-flex justify-content-center">
                    <button
                      type="submit"
                      className="btn btn-primary w-50"
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update Email"}
                    </button>
                  </div>
                </form>
                {message && (
                  <div className="alert alert-success mt-3 text-center" role="alert">
                    {message}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
