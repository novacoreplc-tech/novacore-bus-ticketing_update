import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import useFormValidation from "../hooks/useFormValidation";
import { validators } from "../utils/validation";
import Swal from "sweetalert2";
import { Dropdown } from "react-bootstrap";
import { FaEdit,FaKey, FaTrashAlt, FaUserPlus, FaRoute, FaTimes, FaMoneyBillWave } from "react-icons/fa";
export default function ManagerDashboard() {

const showNotification = (message, type = "success") => {
          alert(message); // simple fallback
        };
const navigate = useNavigate();
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const fname = localStorage.getItem("firstName");
const lname = localStorage.getItem("lastName");

const user = JSON.parse(localStorage.getItem("user"));

const {

            errors,
            validate

        } = useFormValidation();


useEffect(() => {

    if (!token) {
        navigate("/");
        return;
    }

    if (role !== "manager") {
        navigate("/unauthorized");
    }

}, [navigate, token, role]);


  const [activeTab, setActiveTab] = useState("getter");

  /* ================= USERS ================= */
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
 const [routeOptions, setRouteOptions] = useState([]);
const [showUserForm, setShowUserForm] = useState(false);
const [showRouteForm, setShowRouteForm] = useState(false);
const [showPriceForm, setShowPriceForm] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const loadRouteOptions = async () => {
  try {
    const res = await api.get(
      `http://localhost:5000/api/manager/routes/${station}`
    );

    setRouteOptions(res.data);
    console.log(res.data);
  } catch (err) {
    console.log(err);
  }
};
  /* ================= ROUTES ================= */
  const [routes, setRoutes] = useState([]);
  const [routeForm, setRouteForm] = useState({
    destinationName: "",
    DestinationRegion: "",
    Distance: "",
  });

  const [editRoute, setEditRoute] = useState(null);

  /* ================= PRICES ================= */
  const [prices, setPrices] = useState([]);


 const [priceForm, setPriceForm] = useState({
  totalPrice: "",
  Destination: "",
  VehicleLevel: "",
});

  const [editPrice, setEditPrice] = useState(null);

  const station = localStorage.getItem("station");

  /* =====================================================
     LOAD DATA
  ===================================================== */

 useEffect(() => {
  if (activeTab === "routes") {
    loadRoutes();
  }
  else if (activeTab === "prices") {
    loadPrices();
    loadRouteOptions();
  }
  else {
    loadUsers();
  }
}, [activeTab]);


  /* ================= USERS ================= */

  const loadUsers = async () => {
    try {
      const res = await api.get(
        `http://localhost:5000/api/manager/users/${activeTab}`,
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          }
      );
      setUsers(res.data);
    } catch (err) {
      setUsers([]);
    }
  };

  
const addUser = async () => {

  const valid = validate(form, {
    firstName: validators.name,
    lastName: validators.name,
    email: validators.email,
    phoneNumber: validators.phone,
    password: validators.password,
  });


  if (!valid) {


    showNotification(
      "Please fix validation errors.",
      "warning"
    );

    return;
  }


  try {

    await api.post(
      "http://localhost:5000/api/manager/users",
      {
        ...form,
        role: activeTab,
        station: station,
      }
    );


    setForm({
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
    });

   
    loadUsers();
    setShowUserForm(false);
   

  } catch (error) {

    showNotification(
      error.response?.data?.message ||
      "Failed to add user.",
      "error"
    );

  }

};

  const updateUser = async () => {
    await api.put(
      `http://localhost:5000/api/manager/users/${editUser.id}`,
         
      editUser
    );

    setEditUser(null);
    loadUsers();
  };

  const deleteUser = async (id) => {
    await api.delete(`http://localhost:5000/api/manager/users/${id}`,
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          });
    loadUsers();
  };

  /* ================= ROUTES ================= */

  const loadRoutes = async () => {
    const station=localStorage.getItem("station");
    const res = await api.get(`http://localhost:5000/api/manager/routes/${station}`,
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          });
    setRoutes(res.data);
  };

  const addRoute = async () => {
    
     const valid = validate(routeForm,{
    
            destinationName:validators.name,
            DestinationRegion:validators.name,
            Distance:validators.number,
    
        });
    
        if(!valid){
    
            showNotification(
                "Please fix validation errors.",
                "warning"
            );
    
            return;
        }


    await api.post("http://localhost:5000/api/manager/routes",
          {
      ...routeForm,
      creator: localStorage.getItem("email"),
      source: localStorage.getItem("station"),
    });

    setRouteForm({
      destinationName: "",
      DestinationRegion: "",
      Distance: "",
    });

    loadRoutes();
    setShowRouteForm(false);
  };

  const updateRoute = async () => {
    await api.put(
      `http://localhost:5000/api/manager/routes/${editRoute.destinationName}`,
         
      editRoute
    );

    setEditRoute(null);
    loadRoutes();
  };

  const deleteRoute = async (id) => {
    await api.delete(
      `http://localhost:5000/api/manager/routes/${id}`,
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          }
    );
    loadRoutes();
  };

  /* ================= PRICES ================= */

  const loadPrices = async () => {
    const res = await api.get("http://localhost:5000/api/manager/prices",
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          });
    setPrices(res.data);
  };

  const addPrice = async () => {

    const valid = validate(priceForm,{
    
            Destination:validators.select,
            VehicleLevel:validators.select,
            totalPrice:validators.number,
    
        });
    
        if(!valid){
    
            showNotification(
                "Please fix validation errors.",
                "warning"
            );
    
            return;
        }

        
  await api.post(
    "http://localhost:5000/api/manager/prices",
         
    {
      totalPrice: priceForm.totalPrice,
      Destination: priceForm.Destination,
      VehicleLevel: priceForm.VehicleLevel, 
      source: localStorage.getItem("station"),
      Creator: localStorage.getItem("email"),
    }
  );

  setPriceForm({
    totalPrice: "",
    Destination: "",
    VehicleLevel: "",
  });

  loadPrices();
  setShowPriceForm(false);
};

const editRoutePopup = async (route) => {
  const { value: formValues } = await Swal.fire({
    title: "Edit Route",
    html: `
      <input
        id="swal-destination"
        class="swal2-input"
        value="${route.destinationName}"
        disabled
      >

      <input
        id="swal-region"
        class="swal2-input"
        placeholder="Region"
        value="${route.DestinationRegion}"
      >

      <input
        id="swal-distance"
        class="swal2-input"
        type="number"
        placeholder="Distance"
        value="${route.Distance}"
      >
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Update",
    cancelButtonText: "Cancel",

    preConfirm: () => {
      return {
        DestinationRegion:
          document.getElementById("swal-region").value,
        Distance:
          document.getElementById("swal-distance").value,
      };
    },
  });

  if (!formValues) return;

  try {
    await api.put(
      `http://localhost:5000/api/manager/routes/${route.destinationName}`,
      formValues,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "Route updated successfully.",
      timer: 1500,
      showConfirmButton: false,
    });

    loadRoutes();
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Update Failed",
      text: "Unable to update the route.",
    });
  }
};


  const updatePrice = async () => {
    await api.put(
      `http://localhost:5000/api/manager/prices/${editPrice.id}`,
         
      editPrice
    );

    setEditPrice(null);
    loadPrices();
  };

  const deletePrice = async (id) => {
    await api.delete(`http://localhost:5000/api/manager/prices/${id}`,
         {
        headers: {
            Authorization: `Bearer ${token}`,
                 },
          });
    loadPrices();
  };

  /* =====================================================
     UI
  ===================================================== */


const resetPassword = async (id) => {
  const result = await Swal.fire({
    title: "Reset Password",
    html: `
      <input
        id="swal-new-password"
        type="password"
        class="swal2-input"
        placeholder="Enter New Password"
      />

      <input
        id="swal-confirm-password"
        type="password"
        class="swal2-input"
        placeholder="Confirm Password"
      />
    `,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Reset Password",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#3085d6",
    preConfirm: () => {
      const password = document.getElementById("swal-new-password").value;
      const confirmPassword = document.getElementById("swal-confirm-password").value;

      if (!password) {
        Swal.showValidationMessage("Password is required.");
        return false;
      }

      if (password !== confirmPassword) {
        Swal.showValidationMessage("Passwords do not match.");
        return false;
      }

      return password;
    },
  });

  if (!result.isConfirmed) return;

  try {
    await api.put(
      `http://localhost:5000/api/manager/reset-password/${id}`,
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
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Reset Failed",
      text: err.response?.data?.message || "Failed to reset password.",
    });
  }
};

const editUserPopup = async (user) => {
  const { value: formValues } = await Swal.fire({
    title: "Edit User",
    html: `
      <input id="swal-firstName" class="swal2-input" placeholder="First Name" value="${user.firstName}">
      <input id="swal-lastName" class="swal2-input" placeholder="Last Name" value="${user.lastName}">
      <input id="swal-email" class="swal2-input" placeholder="Email" value="${user.email}">
      <input id="swal-phone" class="swal2-input" placeholder="Phone Number" value="${user.phoneNumber}">
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Update",
    cancelButtonText: "Cancel",

    preConfirm: () => {
      return {
        firstName: document.getElementById("swal-firstName").value,
        lastName: document.getElementById("swal-lastName").value,
        email: document.getElementById("swal-email").value,
        phoneNumber: document.getElementById("swal-phone").value,
      };
    },
  });

  if (!formValues) return;

  try {
    await api.put(
      `http://localhost:5000/api/manager/users/${user.id}`,
      formValues,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "User updated successfully.",
      timer: 1500,
      showConfirmButton: false,
    });

    loadUsers();
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Update Failed",
      text: "Unable to update the user.",
    });
  }
};

const editPricePopup = async (price) => {
  const { value: newPrice } = await Swal.fire({
    title: "Edit Price",
    html: `
      <p><strong>${price.Destination}</strong></p>
      <p>${price.VehicleLevel}</p>

      <input
        id="swal-price"
        class="swal2-input"
        type="number"
        value="${price.totalPrice}"
        placeholder="Total Price"
      >
    `,
    showCancelButton: true,
    confirmButtonText: "Update",
    cancelButtonText: "Cancel",
    focusConfirm: false,

    preConfirm: () => {
      const value = document.getElementById("swal-price").value;

      if (!value) {
        Swal.showValidationMessage("Please enter a price");
        return false;
      }

      return value;
    },
  });

  if (!newPrice) return;

  try {
    await api.put(
      `http://localhost:5000/api/manager/prices/${price.id}`,
      {
        ...price,
        totalPrice: newPrice,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "Price updated successfully.",
      timer: 1500,
      showConfirmButton: false,
    });

    loadPrices();
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Update Failed",
      text: "Unable to update the price.",
    });
  }
};
  return (
    
      
      <div
            style={{
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
            }}
          >

      <div style={{ flex: 1 }}>
         <Navbar/>

        <div className="container-fluid mt-4 px-3" style={{
            padding: "50px",
          }}>
          <h2>Welcome, {fname} - {lname}</h2>

          {/* ================= TABS ================= */}
          <div className="mb-4">

  {/* Desktop */}
  <div className="d-none d-md-flex flex-wrap gap-2">

    <button
      className={`btn ${activeTab === "getter" ? "btn-primary" : "btn-secondary"}`}
      onClick={() => setActiveTab("getter")}
    >
      Getter
    </button>

    <button
      className={`btn ${activeTab === "finance" ? "btn-primary" : "btn-secondary"}`}
      onClick={() => setActiveTab("finance")}
    >
      Finance
    </button>

    <button
      className={`btn ${activeTab === "ticketer" ? "btn-primary" : "btn-secondary"}`}
      onClick={() => setActiveTab("ticketer")}
    >
      Ticketer
    </button>

    <button
      className={`btn ${activeTab === "routes" ? "btn-primary" : "btn-secondary"}`}
      onClick={() => setActiveTab("routes")}
    >
      Routes
    </button>

    <button
      className={`btn ${activeTab === "prices" ? "btn-primary" : "btn-secondary"}`}
      onClick={() => setActiveTab("prices")}
    >
      Prices
    </button>

  </div>

  {/* Mobile */}
  <div className="d-md-none">

    <Dropdown>

      <Dropdown.Toggle variant="primary" className="w-100">
        {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
      </Dropdown.Toggle>

      <Dropdown.Menu className="w-100">

        <Dropdown.Item onClick={() => setActiveTab("getter")}>
          Getter
        </Dropdown.Item>

        <Dropdown.Item onClick={() => setActiveTab("finance")}>
          Finance
        </Dropdown.Item>

        <Dropdown.Item onClick={() => setActiveTab("ticketer")}>
          Ticketer
        </Dropdown.Item>

        <Dropdown.Item onClick={() => setActiveTab("routes")}>
          Routes
        </Dropdown.Item>

        <Dropdown.Item onClick={() => setActiveTab("prices")}>
          Prices
        </Dropdown.Item>

      </Dropdown.Menu>

    </Dropdown>

  </div>

</div>

          {/* =====================================================
              USERS SECTION
          ===================================================== */}

          {["getter", "finance", "ticketer"].includes(activeTab) && (
            <>
<button
  className="btn btn-primary mb-3"
  onClick={() => setShowUserForm(!showUserForm)}
>
  {showUserForm ? (
    <>
      <FaTimes className="me-2" />
      Close Form
    </>
  ) : (
    <>
      <FaUserPlus className="me-2" />
      Register {activeTab}
    </>
  )}
</button>

   {showUserForm && (
  <div className="card p-3 mb-4">

  <h4>Add {activeTab}</h4>


  {/* First Name */}
  <input
    className={`form-control mb-1 ${
      errors.firstName ? "is-invalid" : ""
    }`}
    placeholder="First Name"
    value={form.firstName}
    onChange={(e)=>
      setForm({
        ...form,
        firstName:e.target.value
      })
    }
  />

  {errors.firstName && (
    <div className="invalid-feedback d-block mb-2">
      {errors.firstName}
    </div>
  )}



  {/* Last Name */}
  <input
    className={`form-control mb-1 ${
      errors.lastName ? "is-invalid" : ""
    }`}
    placeholder="Last Name"
    value={form.lastName}
    onChange={(e)=>
      setForm({
        ...form,
        lastName:e.target.value
      })
    }
  />

  {errors.lastName && (
    <div className="invalid-feedback d-block mb-2">
      {errors.lastName}
    </div>
  )}



  {/* Email */}
  <input
    className={`form-control mb-1 ${
      errors.email ? "is-invalid" : ""
    }`}
    placeholder="Email"
    value={form.email}
    onChange={(e)=>
      setForm({
        ...form,
        email:e.target.value
      })
    }
  />

  {errors.email && (
    <div className="invalid-feedback d-block mb-2">
      {errors.email}
    </div>
  )}



  {/* Phone */}
  <input
    className={`form-control mb-1 ${
      errors.phoneNumber ? "is-invalid" : ""
    }`}
    placeholder="Phone"
    value={form.phoneNumber}
    onChange={(e)=>
      setForm({
        ...form,
        phoneNumber:e.target.value
      })
    }
  />

  {errors.phoneNumber && (
    <div className="invalid-feedback d-block mb-2">
      {errors.phoneNumber}
    </div>
  )}



  {/* Password */}
  <input
    type="password"
    className={`form-control mb-1 ${
      errors.password ? "is-invalid" : ""
    }`}
    placeholder="Password"
    value={form.password}
    onChange={(e)=>
      setForm({
        ...form,
        password:e.target.value
      })
    }
  />

  {errors.password && (
    <div className="invalid-feedback d-block mb-2">
      {errors.password}
    </div>
  )}



  <button
    className="btn btn-success mt-2"
    onClick={addUser}
  >
    Add {activeTab}
  </button>


</div>
)}     
  
              <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

                <thead className="table-success">
                  <tr>
                    <th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody class="table-body">
                  {users.map((u, index) => (
                    <tr key={u.id}>
                      <td>{index + 1}</td>
                      <td>{u.firstName} {u.lastName}</td>
                      <td>{u.email}</td>
                      <td>{u.phoneNumber}</td>
                      <td>
                  <button
                    className="btn btn-primary btn-sm me-2"
                    title="Edit User"
                    onClick={() => editUserPopup(u)}
                  >
                    <FaEdit className="me-1" />
                    
                  </button>

  <button
    className="btn btn-danger btn-sm me-2"
    title="Delete User"
    onClick={() => {
      Swal.fire({
        title: "Delete User?",
        text: `Are you sure you want to delete ${u.firstName} ${u.lastName}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await deleteUser(u.id);

          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "User has been deleted successfully.",
            timer: 1500,
            showConfirmButton: false,
          });
        }
      });
    }}
  >
    <FaTrashAlt className="me-1" />
    
  </button>

  <button
    className="btn btn-info btn-sm"
    title="Reset Password"
    onClick={() => resetPassword(u.id)}
  >
    <FaKey className="me-1" />
    Reset
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>

            
            </>
          )}

          {/* =====================================================
              ROUTES SECTION
          ===================================================== */}

          {activeTab === "routes" && (
            <>

            <button
  className="btn btn-primary mb-3"
  onClick={() => setShowRouteForm(!showRouteForm)}
>
  {showRouteForm ? (
    <>
      <FaTimes className="me-2" />
      Close Route Form
    </>
  ) : (
    <>
      <FaRoute className="me-2" />
      Add Route
    </>
  )}
</button>


        {showRouteForm && (
  <div className="card p-3 mb-4">

    <h4>Add Route</h4>

    <input
      className="form-control mb-2"
      placeholder="Destination Name"
      value={routeForm.destinationName}
      onChange={(e) =>
        setRouteForm({
          ...routeForm,
          destinationName: e.target.value,
        })
      }
    />

    <input
      className="form-control mb-2"
      placeholder="Region"
      value={routeForm.DestinationRegion}
      onChange={(e) =>
        setRouteForm({
          ...routeForm,
          DestinationRegion: e.target.value,
        })
      }
    />

    <input
      className="form-control mb-2"
      placeholder="Distance"
      value={routeForm.Distance}
      onChange={(e) =>
        setRouteForm({
          ...routeForm,
          Distance: e.target.value,
        })
      }
    />

    <button
      className="btn btn-success"
      onClick={addRoute}
    >
      Add Route
    </button>

  </div>
)}
         
            <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

                <thead className="table-success">
                  <tr>
                    <th>Station</th><th>Region</th><th>Distance</th><th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {routes.map((r) => (
                    <tr key={r.destinationName}>
                      <td>{r.destinationName}</td>
                      <td>{r.DestinationRegion}</td>
                      <td>{r.Distance}</td>
                     <td>
  <button
    className="btn btn-primary btn-sm me-2"
    title="Edit Route"
    onClick={() => editRoutePopup(r)}
  >
    <FaEdit className="me-1" />
    
  </button>

  <button
    className="btn btn-danger btn-sm"
    title="Delete Route"
    onClick={() => {
      Swal.fire({
        title: "Delete Route?",
        text: `Are you sure you want to delete the route "${r.id}"?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await deleteRoute(r.id);

          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "Route has been deleted successfully.",
            timer: 1500,
            showConfirmButton: false,
          });
        }
      });
    }}
  >
    <FaTrashAlt className="me-1" />
    
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
          </div>
             
            </>
          )}

          {/* =====================================================
              PRICES SECTION
          ===================================================== */}

          {activeTab === "prices" && (
            <>

            <button
  className="btn btn-primary mb-3"
  onClick={() => setShowPriceForm(!showPriceForm)}
>
  {showPriceForm ? (
    <>
      <FaTimes className="me-2" />
      Close Price Form
    </>
  ) : (
    <>
      <FaMoneyBillWave className="me-2" />
      Add Price
    </>
  )}
</button>


              {showPriceForm && (
  <div className="card p-3 mb-4">

    <h4>Add Price</h4>

    <input
      type="number"
      className="form-control mb-2"
      placeholder="Total Price"
      value={priceForm.totalPrice}
      onChange={(e) =>
        setPriceForm({
          ...priceForm,
          totalPrice: Number(e.target.value),
        })
      }
    />

    <select
      className="form-control mb-2"
      value={priceForm.Destination}
      onChange={(e) =>
        setPriceForm({
          ...priceForm,
          Destination: e.target.value,
        })
      }
    >
      <option value="">Select Destination</option>

      {routeOptions.map((route) => (
        <option
          key={route.destinationName}
          value={route.destinationName}
        >
          {route.destinationName} - {route.DestinationRegion}
        </option>
      ))}
    </select>

    <select
      className="form-control mb-2"
      value={priceForm.VehicleLevel}
      onChange={(e) =>
        setPriceForm({
          ...priceForm,
          VehicleLevel: e.target.value,
        })
      }
    >
      <option value="">Select Vehicle Level</option>

      <option value="Small1stlevel">Small 1st Level</option>
      <option value="Small2ndlevel">Small 2nd Level</option>
      <option value="Small3rdlevel">Small 3rd Level</option>

      <option value="Medium1stlevel">Medium 1st Level</option>
      <option value="Medium2ndlevel">Medium 2nd Level</option>
      <option value="Medium3rdlevel">Medium 3rd Level</option>

      <option value="Large1stlevel">Large 1st Level</option>
      <option value="Large2ndlevel">Large 2nd Level</option>
      <option value="Large3rdlevel">Large 2nd Level</option>
    </select>

    <button
      className="btn btn-success w-100"
      onClick={addPrice}
    >
      Add Price
    </button>

  </div>
)}

  <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

                <thead className="table-success">
    <tr>
      <th>#</th>
      <th>Destination</th>
      <th>Vehicle Level</th>
      <th>Total Price</th>
      <th>Service Charge</th>
      <th>Tariff</th>
      <th>Actions</th>
    </tr>
  </thead>

  <tbody>
    {prices.map((p,index) => (
      <tr key={p.id}>
        <td>{index + 1}</td>
        <td>{p.Destination}</td>
        <td>{p.VehicleLevel}</td>
        <td>{p.totalPrice}</td>
        <td>{p.serviceCharge}</td>
        <td>{p.tariff}</td>

        <td>
  <button
    className="btn btn-primary btn-sm me-2"
    onClick={() => editPricePopup(p)}
    title="Edit Price"
  >
    <FaEdit className="me-1" />
   
  </button>

  <button
    className="btn btn-danger btn-sm"
    title="Delete Price"
    onClick={() => {
      Swal.fire({
        title: "Delete Price?",
        text: `${p.Destination}`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await deletePrice(p.id);

          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "Price has been deleted successfully.",
            timer: 1500,
            showConfirmButton: false,
          });
        }
      });
    }}
  >
    <FaTrashAlt className="me-1" />
    
  </button>
</td>
        </tr>
        ))}
    </tbody>
    </table>
    </div>
                 
            </>
          )}

        </div>
      </div>
    </div>
  );
}