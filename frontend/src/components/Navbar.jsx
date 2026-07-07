import React, { useEffect, useState } from "react";
import {
  BellFill,
  PersonCircle,
  MoonStarsFill,
  SunFill,
  BoxArrowRight,
  GearFill,
  PersonFill,
} from "react-bootstrap-icons";
import api from "../api/axios";
import { Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import Swal from "sweetalert2";
import "bootstrap/dist/css/bootstrap.min.css";
// Import your logo
import logo from "../assets/logo.png"; // <-- Replace with your logo
import { checkSession } from "./SessionManager";


export default function Navbar() {
  
   useEffect(() => {
    checkSession();
  }, []);
  const navigate = useNavigate();

  const token = 
    localStorage.getItem("token");
 
  const role =
    localStorage.getItem("role") || "Admin";
const email = localStorage.getItem("email");
const fname = localStorage.getItem("firstName");
const lname = localStorage.getItem("lastName");

  const [dateTime, setDateTime] = useState(new Date());

  const [darkMode, setDarkMode] = useState(true);

     const [newPassword, setnewPassword] = useState("");
     const [confirmPassword, setconfirmPassword] = useState("");

  const [profile, setProfile] = useState({
  email: localStorage.getItem("email") || "",
  role: localStorage.getItem("role") || "",
});

const EditPassword = () => {
  Swal.fire({
    title: email,
    html: `
       <input id="swal-new-password" class="swal2-input" placeholder="New Password"
        value="${newPassword}"  />

       <input id="swal-confirm-password"  class="swal2-input" placeholder="Confirm Password"
        value="${confirmPassword}"  />
    `,
    confirmButtonText: "Update",
    showCancelButton: true,
    preConfirm: () => {
                const newPassword = document.getElementById("swal-new-password").value;
                const confirmPassword = document.getElementById("swal-confirm-password").value;

                if (newPassword !== confirmPassword) {
                  Swal.showValidationMessage("Passwords do not match");
                  return false;
                }

                return { newPassword };
              },
    
  }).then(async (result) => {
  if (!result.isConfirmed) return;

  const { newPassword } = result.value;
  
console.log(email);
  await api.put(
    `http://localhost:5000/api/auth/reset-password/${email}`,
    {
      password: newPassword,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  Swal.fire("Success", "Password updated successfully", "success");
});
};
  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    console.log("Dark Mode:", darkMode);
    if (darkMode) {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  }, [darkMode]);
 
  const logout = () => {
  Swal.fire({
    title: "Logout?",
    icon: "warning",
    showCancelButton: true,
  }).then((res) => {
    if (res.isConfirmed) {
      localStorage.clear();
      navigate("/");
    }
  });
};
  return (
    <nav className="dashboard-navbar">

      {/* LEFT */}

      <div className="nav-left">

        <img
          src={logo}
          alt="Logo"
          className="system-logo"
        />

        <div>


        </div>

      </div>

      {/* CENTER */}

      <div className="nav-center">

        <h5 className="clock-time">
          {dateTime.toLocaleTimeString()}
        </h5>

        <small className="clock-date">
          {dateTime.toLocaleDateString()}
        </small>

      </div>

      {/* RIGHT */}

      <div className="nav-right">

        {/* Theme */}

        <button
          className="icon-btn"
          onClick={() => {
            console.log("clicked");
            setDarkMode(prev => !prev);
        }}
        >
          {darkMode ? (
            <SunFill />
          ) : (
            <MoonStarsFill />
          )}
        </button>

        {/* Notification */}

        <button className="icon-btn">

          <BellFill />

          <span className="notification-dot"></span>

        </button>

        {/* User */}

        <Dropdown align="end">

          <Dropdown.Toggle
            variant="transparent"
            className="profile-toggle"
          >

                     <PersonCircle
            size={35}
            color={darkMode ? "#ffffff" : "#1e1e1e"}
          />

          </Dropdown.Toggle>

          <Dropdown.Menu className="profile-menu">

              <h6> {email}
              </h6>


            <Dropdown.Divider />

            
          <Dropdown.Item onClick={EditPassword} style={{ color:darkMode ? "#ffffff" : "#1e1e1e"}}>
            <GearFill className="me-2" style={{ color:darkMode ? "#ffffff" : "#1e1e1e"}}/>
             Password Update
          </Dropdown.Item>

            <Dropdown.Divider />

            <Dropdown.Item
              className="text-danger"
              onClick={logout}
            >

              <BoxArrowRight
                className="me-2"
              />

              Logout

            </Dropdown.Item>

          </Dropdown.Menu>

        </Dropdown>

      </div>

    </nav>
  );
}   