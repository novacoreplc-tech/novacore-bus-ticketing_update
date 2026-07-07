import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import DashboardCards from "../components/DashboardCards";
import { FaEdit, FaTrashAlt, FaKey } from "react-icons/fa";
import "../styles/dashboard.css";
import useFormValidation from "../hooks/useFormValidation";
import { validators } from "../utils/validation";
import Swal from "sweetalert2";
export default function AdminDashboard() {
const [error, setError] = useState("");
const [success, setSuccess] = useState("");
const showNotification = (message, type = "success") => {
    if (type === "error" || type === "warning") {
        setError(message);
        setSuccess("");
    } else {
        setSuccess(message);
        setError("");
    }

    setTimeout(() => {
        setError("");
        setSuccess("");
    }, 3000);
};

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const {

            errors,
            validate

        } = useFormValidation();

        useEffect(() => {
          

          if (!token) {
            navigate("/");
          }

          if (role !== "admin") {
            navigate("/unauthorized");
          }
        }, []);


  /* ===========================================
      MAIN TABS
  =========================================== */

  const [mainTab, setMainTab] = useState("stations");

  const [stationTab, setStationTab] = useState("list");

  const [managerTab, setManagerTab] = useState("list");

  /* ===========================================
      DATA
  =========================================== */

  const [stations, setStations] = useState([]);

  const [managers, setManagers] = useState([]);

  const [users, setUsers] = useState([]);

  const [routes, setRoutes] = useState([]);

  const [vehicles, setVehicles] = useState([]);

  const [tickets, setTickets] = useState(0);

   const [revenue, setRevenue] = useState(0);
  /* ===========================================
      SEARCH
  =========================================== */

  const [stationSearch, setStationSearch] = useState("");

  const [managerSearch, setManagerSearch] = useState("");

  /* ===========================================
      FORMS
  =========================================== */

  const [stationForm, setStationForm] = useState({
    stationName: "",
    Region: "",
  });

  const [managerForm, setManagerForm] = useState({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phoneNumber: "",
  station: "",
});

  /* ===========================================
      EDIT
  =========================================== */

  const [editStation, setEditStation] =
    useState(null);

  const [editManager, setEditManager] =
    useState(null);

  /* ===========================================
      LOAD DATA
  =========================================== */

  useEffect(() => {
    loadStations();
    loadManagers();
    loadusers();
    loadRoutes();
    loadvehicles();
    loadTickets();
    loadRevenue();
  }, []);

  /* ===========================================
      LOAD STATIONS
  =========================================== */

  const loadStations = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/stations"
      );

      setStations(res.data);
    } 
    catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };

  /* ===========================================
      LOAD MANAGERS
  =========================================== */

  const loadManagers = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/managers"
      );

      setManagers(res.data);
        } catch(err){
        showNotification(
            err.response?.data?.message ||
            "Operation failed.",
            "error"
        );
    }
  };
const loadusers = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/users"
      );

      setUsers(res.data);
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };
  const loadRoutes = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/route"
      );

      setRoutes(res.data);
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };
   const loadvehicles = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/vehicle"
      );

      setVehicles(res.data);
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };

   const loadTickets = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/ticket"
      );

      setTickets(res.data);
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };

  const loadRevenue = async () => {
    try {
      const res = await api.get(
        "http://localhost:5000/api/admin/revenue"
      );

      setRevenue(res.data);
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };
  /* ===========================================
      ADD STATION
  =========================================== */

  const addStation = async () => {
     const valid = validate(stationForm,{

        stationName:validators.name,

        Region:validators.name,


    });

    if(!valid){

        showNotification(
            "Please fix validation errors.",
            "warning"
        );

        return;
    }
    try {
      await api.post(
        "http://localhost:5000/api/admin/stations",
        stationForm
      );

      setStationForm({
        stationName: "",
        Region: "",
      });

      loadStations();

      showNotification("Station Added Successfully");
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };

  /* ===========================================
      UPDATE STATION
  =========================================== */

  const updateStation = async () => {
    try {
      await api.put(
        `http://localhost:5000/api/admin/stations/${editStation.id}`,
        editStation
      );

      setEditStation(null);

      loadStations();

      showNotification("Station Updated Successfully");
    } catch(err){
    showNotification(
        err.response?.data?.message ||
        "Operation failed.",
        "error"
    );
}
  };

  /* ===========================================
      DELETE STATION
  =========================================== */

  const deleteStation = async (id) => {
  const result = await Swal.fire({
    title: "Delete Station?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    await api.delete(`/admin/stations/${id}`);

    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "Station deleted successfully.",
      timer: 1500,
      showConfirmButton: false,
    });

    loadStations();
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Delete Failed",
      text: err.response?.data?.message || "Operation failed.",
    });
  }
};

  /* ===========================================
      ADD MANAGER
  =========================================== */
const addManager = async () => {

  if (!managerForm.station) {
    showNotification("Please select a station.");
    return;
  }

  const valid = validate(managerForm, {
    firstName: validators.name,
    lastName: validators.name,
    email: validators.email,
    password: validators.password,
    phoneNumber: validators.phone,
    station: validators.select,
  });

  if (!valid) {
    showNotification("Please fix validation errors.", "warning");
    return;
  }
   console.log("POST /managers reached");

  try {

    await api.post("http://localhost:5000/api/admin/managers", managerForm);

    setManagerForm({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      phoneNumber: "",
      station: "",
    });

    loadManagers();

    showNotification("Manager Added Successfully");

  } catch (err) {

     console.log("Full Error:", err);
  console.log("Response:", err.response);
  console.log("Response Data:", err.response?.data);

    showNotification(
      err.response?.data?.message || "Unable to save manager.",
      "error"
    );

  }

};

  /* ===========================================
    UPDATE MANAGER
=========================================== */

const updateManager = async () => {

  try {

    await api.put(
      `http://localhost:5000/api/admin/managers/${editManager.id}`,
      {
        firstName: editManager.firstName,
        lastName: editManager.lastName,
        email: editManager.email,
        phoneNumber: editManager.phoneNumber,
        station: editManager.station,
      }
    );


    setEditManager(null);

    loadManagers();

    showNotification(
      "Manager Updated Successfully",
      "success"
    );


  } catch(err){

    showNotification(
      err.response?.data?.message ||
      "Manager update failed.",
      "error"
    );

  }

};

  /* ===========================================
      DELETE MANAGER
  =========================================== */

  const deleteManager = async (id) => {
  const result = await Swal.fire({
    title: "Delete Manager?",
    text: "Are you sure you want to delete this manager? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    await api.delete(`/admin/managers/${id}`);

    await Swal.fire({
      icon: "success",
      title: "Deleted",
      text: "Manager deleted successfully.",
      timer: 1500,
      showConfirmButton: false,
    });

    loadManagers();
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Delete Failed",
      text: err.response?.data?.message || "Operation failed.",
    });
  }
};

  /* ===========================================
      FILTERED DATA
  =========================================== */

  const filteredStations = stations.filter((s) =>
    s.stationName
      .toLowerCase()
      .includes(stationSearch.toLowerCase())
  );

  const filteredManagers = managers.filter(
    (m) =>
      `${m.firstName} ${m.lastName}`
        .toLowerCase()
        .includes(managerSearch.toLowerCase()) ||
       m.email
        .toLowerCase()
        .includes(managerSearch.toLowerCase())
  );


  const resetPassword = async (managerId) => {
  const result = await Swal.fire({
    title: "Reset Password",
    html: `
      <input
        id="swal-password"
        type="password"
        class="swal2-input"
        placeholder="Enter New Password"
      />
    `,
    icon: "info",
    showCancelButton: true,
    confirmButtonText: "Reset Password",
    cancelButtonText: "Cancel",
    preConfirm: () => {
      const password = document.getElementById("swal-password").value;

      if (!password) {
        Swal.showValidationMessage("Password is required");
        return false;
      }

      return password;
    },
  });

  if (!result.isConfirmed) return;

  console.log("Manager ID:", managerId);

  try {
    await api.put(
      `http://localhost:5000/api/admin/reset-password/${managerId}`,
      {
        password: result.value,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    Swal.fire({
      icon: "success",
      title: "Success",
      text: "Password reset successfully.",
    });
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Reset Failed",
      text: err.response?.data?.message || "Failed to reset password.",
    });
  }
};

  return (<div className="dashboard-container">

                  {/* ================= MAIN CONTENT ================= */}

                  <div
                    className="dashboard-content"
                   >

                      {/* NAVBAR */}

                      <Navbar />
                  


                  <div className="page-content">

                      {error && (
                          <div className="alert alert-danger mb-3">
                              {error}
                          </div>
                      )}

                      {success && (
                          <div className="alert alert-success mb-3">
                              {success}
                          </div>
                      )}
                </div>
                      {/* PAGE */}

                      <div className="page-content">

                        {/* PAGE TITLE */}

                          <div className="d-flex justify-content-between align-items-center mb-4">

                              <div>
                                <h2 className="fw-bold">
                                  Admin Dashboard
                                </h2>

                                
                            </div>

                          </div>

                            {/* ================= DASHBOARD CARDS ================= */}

                            <DashboardCards
                              stations={stations}
                              managers={managers}
                              routes={routes}
                              tickets={tickets.totalTickets}
                              staff={users}
                              vehicles={vehicles}
                              revenue={revenue.totalRevenues} 
                              
                            />

                            {/* ================= MAIN CARD ================= */}

                            <div className="container-fluid mt-4 px-3">

                              <div className="card-body">

                                {/* MAIN TABS */}

                                <ul className="nav nav-pills mb-4">

                                  <li className="nav-item">

                                    <button
                                      className={`nav-link ${
                                        mainTab === "stations"
                                          ? "active"
                                          : ""
                                      }`}
                                      onClick={() =>
                                        setMainTab("stations")
                                      }
                                    >
                                      🚌 Stations
                                    </button>

                                  </li>

                                  <li className="nav-item">

                                    <button
                                      className={`nav-link ${
                                        mainTab === "managers"
                                          ? "active"
                                          : ""
                                      }`}
                                      onClick={() =>
                                        setMainTab("managers")
                                      }
                                    >
                                      👨‍💼 Managers
                                    </button>

                                  </li>

                                </ul>

                                {/* ===========================================================
                                    STATIONS
                                =========================================================== */}

                                {mainTab === "stations" && (

                                  <>

                                    {/* SUB TABS */}

                                    <ul className="nav nav-tabs mb-4">

                                      <li className="nav-item">

                                        <button
                                          className={`nav-link ${
                                            stationTab === "add"
                                              ? "active"
                                              : ""
                                          }`}
                                          onClick={() =>
                                            setStationTab("add")
                                          }
                                        >
                                          ➕ Add Station
                                        </button>

                                      </li>

                                      <li className="nav-item">

                                        <button
                                          className={`nav-link ${
                                            stationTab === "list"
                                              ? "active"
                                              : ""
                                          }`}
                                          onClick={() =>
                                            setStationTab("list")
                                          }
                                        >
                                          📋 Station List
                                        </button>

                                      </li>

                                    </ul>
                                    {/* ================= ADD STATION ================= */}

                            {stationTab === "add" && (
                              <div className="row">

                                <div className="col-lg-6">

                            <div className="card shadow border-0">

                              <div className="card-header bg-primary text-white">
                                <h4 className="mb-0">Add New Station</h4>
                              </div>

                              <div className="card-body">

                                <div className="mb-3">
                                  <label className="form-label">
                                    Station Name
                                  </label>

                                  <input
                                    className="form-control"
                                    placeholder="Enter Station Name"
                                    value={stationForm.stationName}
                                    onChange={(e) =>
                                      setStationForm({
                                        ...stationForm,
                                        stationName: e.target.value,
                                      })
                                    }
                                  />
                                </div>

                                <div className="mb-3">
                                  <label className="form-label">
                                    Region
                                  </label>

                                  <input
                                    className="form-control"
                                    placeholder="Enter Region"
                                    value={stationForm.Region}
                                    onChange={(e) =>
                                      setStationForm({
                                        ...stationForm,
                                        Region: e.target.value,
                                      })
                                    }
                                  />
                                </div>

                                <div className="d-flex gap-2">

  <button
    className="btn btn-success w-100"
    onClick={addStation}
  >
    Save Station
  </button>


  <button
    className="btn btn-secondary w-100"
    onClick={() => {
      setStationTab("list");

      setStationForm({
        stationName: "",
        Region: "",
      });
    }}
  >
    Cancel
  </button>

</div>

                        </div>

                      </div>

                    </div>

                    <div className="col-lg-6 d-flex align-items-center">

                      <div className="card shadow border-0 w-100">

                        <div className="card-body text-center">

                          <h2>🚌</h2>

                          <h4>Station Information</h4>

                          <p className="text-muted">

                            Register bus stations for the transport system.

                          </p>

                        </div>

                      </div>

                    </div>

                  </div>
                )}

                {/* ================= STATION LIST ================= */}

                {stationTab === "list" && (
                  <>

                    <div className="d-flex justify-content-between mb-3">

                    
                      <input
                        className="form-control search-box"
                        placeholder="Search Station..."
                        value={stationSearch}
                        onChange={(e) =>
                          setStationSearch(e.target.value)
                        }
                      />

                    </div>

                    <div className="table-responsive">

                      <table className="table table-hover table-striped">

                        <thead className="table-success">

                          <tr>

                            <th>#</th>

                            <th>Station Name</th>

                            <th>Region</th>

                            <th width="180">
                              Actions
                            </th>

                          </tr>

                        </thead>

                        <tbody>

                          {filteredStations.map((station, index) => (

                            <tr key={station.id}>

                              <td>{index + 1}</td>

                              <td>{station.stationName}</td>

                              <td>{station.Region}</td>

                             <td>

  <button
    className="btn btn-outline-primary btn-sm me-2"
    title="Edit Station"
    onClick={() => setEditStation(station)}
  >
    <FaEdit />
  </button>

  <button
    className="btn btn-outline-danger btn-sm"
    title="Delete Station"
    onClick={() => deleteStation(station.id)}
  >
    <FaTrashAlt />
  </button>

</td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                    {/* ================= EDIT STATION ================= */}

                    {editStation && (

                      <div
                        className="modal fade show"
                        style={{
                          display: "block",
                          background: "rgba(0,0,0,.4)",
                        }}
                      >

                        <div className="modal-dialog">

                          <div className="modal-content">

                            <div className="modal-header">

                              <h4>Edit Station</h4>

                              <button
                                className="btn-close"
                                onClick={() =>
                                  setEditStation(null)
                                }
                              />

                            </div>

                            <div className="modal-body">

                              <input
                                className="form-control mb-3"
                                value={editStation.stationName}
                                onChange={(e) =>
                                  setEditStation({
                                    ...editStation,
                                    stationName: e.target.value,
                                  })
                                }
                              />

                              <input
                                className="form-control"
                                value={editStation.Region}
                                onChange={(e) =>
                                  setEditStation({
                                    ...editStation,
                                    Region: e.target.value,
                                  })
                                }
                              />

                            </div>

                            <div className="modal-footer">

                              <button
                                className="btn btn-secondary"
                                onClick={() =>
                                  setEditStation(null)
                                }
                              >
                                Cancel
                              </button>

                              <button
                                className="btn btn-primary"
                                onClick={updateStation}
                              >
                                Update
                              </button>

                            </div>

                          </div>

                        </div>

                      </div>

                    )}

                  </>
                )}
              </>

           )}
                {/* ================= END STATION SECTION ================= */}

                {mainTab === "managers" && (

                <>{/* ================= MANAGER TABS ================= */}

                <ul className="nav nav-tabs mb-4">

                  <li className="nav-item">
                    <button
                      className={`nav-link ${
                        managerTab === "add" ? "active" : ""
                      }`}
                      onClick={() => setManagerTab("add")}
                    >
                      ➕ Add Manager
                    </button>
                  </li>

                  <li className="nav-item">
                    <button
                      className={`nav-link ${
                        managerTab === "list" ? "active" : ""
                      }`}
                      onClick={() => setManagerTab("list")}
                    >
                      📋 Manager List
                    </button>
                  </li>

                </ul>

                {/* ================= ADD MANAGER ================= */}

                {managerTab === "add" && (

                <div className="row">

                <div className="col-lg-6">

                <div className="card shadow border-0">

                <div className="card-header bg-success text-white">
                <h4 className="mb-0">
                Add New Manager
                </h4>
                </div>

                <div className="card-body">
                
                <input
                className="form-control mb-3"
                placeholder="First Name"
                value={managerForm.firstName}
                onChange={(e)=>
                setManagerForm({
                ...managerForm,
                firstName:e.target.value
                })
                }
                />

                <input
                className="form-control mb-3"
                placeholder="Last Name"
                value={managerForm.lastName}
                onChange={(e)=>
                setManagerForm({
                ...managerForm,
                lastName:e.target.value
                })
                }
                />

                <input
                className={`form-control ${
                    errors.email ? "is-invalid" : ""
                    }`}
                placeholder="Email"
                value={managerForm.email}
                onChange={(e)=>
                setManagerForm({
                ...managerForm,
                email:e.target.value
                })
                }
                />

                <input
                type="password"
                className="form-control mb-3"
                placeholder="Password"
                value={managerForm.password}
                onChange={(e)=>
                setManagerForm({
                ...managerForm,
                password:e.target.value
                })
                }
                />

                <input
                className="form-control mb-3"
                placeholder="Phone Number"
                value={managerForm.phoneNumber}
                onChange={(e)=>
                setManagerForm({
                ...managerForm,
                phoneNumber:e.target.value
                })
                }
                />
                <div className="mb-3">
                
                  <select
                    className="form-select"
                    value={managerForm.station}
                    onChange={(e) =>
                      setManagerForm({
                        ...managerForm,
                        station: e.target.value,
                      })
                    }
                  >
                    <option value="">Select Station</option>

                    {stations.map((station) => (
                      <option key={station.id} value={station.stationName}>
                        {station.stationName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="d-flex gap-2">

  <button
    className="btn btn-success w-100"
    onClick={addManager}
  >
    Save Manager
  </button>


  <button
    className="btn btn-secondary w-100"
    onClick={() => {
      setManagerTab("list");

      setManagerForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phoneNumber: "",
        station: "",
      });
    }}
  >
    Cancel
  </button>

</div>

                </div>

                </div>

                </div>

                <div className="col-lg-6">

                <div className="card shadow border-0">

                <div className="card-body text-center">

                <h1>👨‍💼</h1>

                <h4>Manager Registration</h4>

                <p className="text-muted">
                Create new station managers.
                </p>

                </div>

                </div>

                </div>

                </div>

                )}

                {/* ================= MANAGER LIST ================= */}

                {managerTab==="list" && (

                <>

                <div className="d-flex justify-content-between mb-3">

                
                <input
                className="form-control search-box"
                placeholder="Search Manager..."
                value={managerSearch}
                onChange={(e)=>
                setManagerSearch(e.target.value)
                }
                />

                </div>

                <div className="table-responsive">

                <table className="table table-hover table-striped">

                <thead className="table-success">

                <tr>

                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>station</th>
                <th width="250">
                Actions
                </th>

                </tr>

                </thead>

                <tbody>

                {filteredManagers.map((manager, index)=>(

                <tr key={manager.id}>

                <td>{index + 1}</td>

                <td>
                {manager.firstName} {manager.lastName}
                </td>

                <td>{manager.email}</td>

                <td>{manager.phoneNumber}</td>
                <td>{manager.station}</td>

               <td>

  {/* EDIT */}
                  <button
                    className="btn btn-outline-primary btn-sm me-2"
                    title="Edit Manager"
                    onClick={() =>
                  setEditManager({
                    ...manager,
                    station: manager.station || ""
                  })
                  }
  >
    <FaEdit />
  </button>

  {/* RESET PASSWORD */}
  <button
  className="btn btn-outline-info btn-sm me-2"
  title="Reset Password"
  onClick={() => resetPassword(manager.id)}
>
  <FaKey className="me-1" />
  Reset
</button>

  {/* DELETE */}
  <button
    className="btn btn-outline-danger btn-sm"
    title="Delete Manager"
    onClick={() => deleteManager(manager.id)}
  >
    <FaTrashAlt />
  </button>

</td>

                </tr>

                ))}

                </tbody>

                </table>

                </div>

                {/* ================= EDIT MANAGER ================= */}

                {editManager && (

                <div
                className="modal fade show"
                style={{
                display:"block",
                background:"rgba(0,0,0,.5)"
                }}
                >

                <div className="modal-dialog modal-lg">

                <div className="modal-content">

                <div className="modal-header">

                <h4>Edit Manager</h4>

                <button
                className="btn-close"
                onClick={()=>
                setEditManager(null)
                }
                />

                </div>

                <div className="modal-body">

                <div className="row">

                <div className="col-md-6">

                <input
                className="form-control mb-3"
                value={editManager.firstName}
                onChange={(e)=>
                setEditManager({
                ...editManager,
                firstName:e.target.value
                })
                }
                />

                </div>

                <div className="col-md-6">

                <input
                className="form-control mb-3"
                value={editManager.lastName}
                onChange={(e)=>
                setEditManager({
                ...editManager,
                lastName:e.target.value
                })
                }
                />

                </div>

                <div className="col-md-6">

                <input
                className="form-control mb-3"
                value={editManager.email}
                onChange={(e)=>
                setEditManager({
                ...editManager,
                email:e.target.value
                })
                }
                />

                </div>

                <div className="col-md-6">

                <input
                className="form-control mb-3"
                value={editManager.phoneNumber}
                onChange={(e)=>
                setEditManager({
                ...editManager,
                phoneNumber:e.target.value
                })
                }
                />

                </div>
                <div className="col-md-6">

<label className="form-label">
 Station
</label>

<select
className="form-select mb-3"
value={editManager.station || ""}
onChange={(e)=> 
  setEditManager({
    ...editManager,
    station:e.target.value
  })
}
>

<option value="">
Select Station
</option>


{stations.map((station)=>(

<option
key={station.id}
value={station.stationName}
>

{station.stationName}

</option>

))}


</select>

</div>

                </div>

                </div>

                <div className="modal-footer">

                <button
                className="btn btn-secondary"
                onClick={()=>
                setEditManager(null)
                }
                >
                Cancel
                </button>

                <button
                className="btn btn-primary"
                onClick={updateManager}
                >
                Update
                </button>

                </div>

                </div>

                </div>

                </div>

                )}

                </>

                )}

                </>

                )}

                </div>

                </div>

                </div>

                </div>
</div>
                );
                }