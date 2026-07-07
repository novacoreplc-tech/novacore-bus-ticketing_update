import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import useFormValidation from "../hooks/useFormValidation";
import { validators } from "../utils/validation";
import Swal from "sweetalert2";
import "../styles/finance.css"; 
import {
  Ban,
  CalendarEvent,
  PlayCircleFill,
  CheckCircle,
  ArrowCounterclockwise,
  HourglassSplit,
  CashStack,
  PeopleFill
} from "react-bootstrap-icons";
export default function FinanceDashboard() {

const station = localStorage.getItem("station");

const navigate = useNavigate();
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

useEffect(() => {

    if (!token) {
        navigate("/");
        return;
    }

    if (role !== "finance") {
        navigate("/unauthorized");
    }

}, [navigate, token, role]);



  const [activeTab, setActiveTab] =
    useState("pending");

  const [AllSchedules,
    setAllSchedules] =
    useState([]);

  const [pendingSchedules,
    setPendingSchedules] =
    useState([]);

  const [paidSchedules,
    setPaidSchedules] =
    useState([]);

  const [loading,
    setLoading] =
    useState(false);
const [search, setSearch] = useState("");

const filterSchedules = (schedules) => {
  return schedules.filter((s) => {
    const keyword = search.toLowerCase();

    const ticketer = s.assignedTicketer
      ? s.assignedTicketer.substring(
          0,
          s.assignedTicketer.indexOf("@")
        )
      : "";

    return (
      (s.plateNumber || "")
        .toLowerCase()
        .includes(keyword) ||

      (s.Destination || "")
        .toLowerCase()
        .includes(keyword) ||

      ticketer
        .toLowerCase()
        .includes(keyword) ||

      (s.status || "")
        .toLowerCase()
        .includes(keyword)
    );
  });
};
const filteredAll = filterSchedules(AllSchedules);
const filteredPending = filterSchedules(pendingSchedules);
const filteredPaid = filterSchedules(paidSchedules);


    // ==========================
  // LOAD All
  // ==========================
  const loadAllSchedules =
    async () => {

      try {

        setLoading(true);

        const res = await api.get(
          "http://localhost:5000/api/finance/All",
          
        );

        setAllSchedules(res.data);

      } catch (err) {

        console.error(err);

      } finally {

        setLoading(false);

      }

    };


  // ==========================
  // LOAD PENDING
  // ==========================
  const loadPendingSchedules =
    async () => {

      try {

        setLoading(true);

        const res = await api.get(
          "http://localhost:5000/api/finance/pending",
          
        );

        setPendingSchedules(res.data);

      } catch (err) {

        console.error(err);

      } finally {

        setLoading(false);

      }

    };

  // ==========================
  // LOAD PAID HISTORY
  // ==========================
  const loadPaidSchedules =
    async () => {

      try {

        const res = await api.get(
          "http://localhost:5000/api/finance/paid",
          
        );

        setPaidSchedules(res.data);

      } catch (err) {

        console.error(err);

      }

    };

  // ==========================
  // LOAD ALL
  // ==========================
  const loadAll = () => {

    loadAllSchedules();
    loadPendingSchedules();
    loadPaidSchedules();

  };

  useEffect(() => {

    loadAll();

  }, []);

  // ==========================
  // APPROVE PAYMENT
  // ==========================
  const approveSchedule =
    async (scheduleId) => {

      const result =
        await Swal.fire({

          title: "Approve Payment?",

          text:
            "Are you sure you want to approve this request?",

          icon: "question",

          showCancelButton: true,

          confirmButtonText: "Approve",

          cancelButtonText: "Cancel",

          confirmButtonColor: "#198754",

          cancelButtonColor: "#6c757d",

        });

      if (!result.isConfirmed)
        return;

      try {

        const res =
          await api.put(

            `http://localhost:5000/api/finance/approve/${scheduleId}`,

            {},

            

          );

        Swal.fire({

          icon: "success",

          title: "Approved",

          text: res.data.message,

        });

        loadAll();

      } catch (err) {

        Swal.fire({

          icon: "error",

          title: "Error",

          text:
            err.response?.data?.message ||
            "Approval failed.",

        });

      }

    };


    // ==========================
// CHECKOUT VEHICLE
// ==========================
const checkoutSchedule = async (scheduleId) => {

  const result = await Swal.fire({
    title: "Checkout Vehicle?",
    text: "Are you sure you want to checkout this vehicle?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Checkout",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#0d6efd",
  });

  if (!result.isConfirmed) return;


  try {

    const res = await api.put(
      `http://localhost:5000/api/finance/checkout/${scheduleId}`,
      {}
    );


    Swal.fire({
      icon: "success",
      title: "Checked Out",
      text: res.data.message,
    });


    loadAll();


  } catch (err) {

    Swal.fire({
      icon: "error",
      title: "Error",
      text:
        err.response?.data?.message ||
        "Checkout failed.",
    });

  }

};

  // ==========================
  // REJECT REQUEST
  // ==========================
  const rejectSchedule =
    async (scheduleId) => {

      const result =
        await Swal.fire({

          title: "Reject Request?",

          text:
            "The schedule will be returned to the ticketer.",

          icon: "warning",

          showCancelButton: true,

          confirmButtonText: "Reject",

          cancelButtonText: "Cancel",

          confirmButtonColor: "#dc3545",

        });

      if (!result.isConfirmed)
        return;

      try {

        const res =
          await api.put(

            `http://localhost:5000/api/finance/reject/${scheduleId}`,

            {},

            

          );

        Swal.fire({

          icon: "success",

          title: "Rejected",

          text: res.data.message,

        });

        loadAll();

      } catch (err) {

  console.error(err);

  Swal.fire({
    icon: "error",
    title: "Error",
    text:
      err.response?.data?.message ||
      err.response?.data?.sqlMessage ||
      err.message ||
      "Reject failed.",
  });


      }

    };

const [showColumnsMenu, setShowColumnsMenu] = useState(false);
const [visibleColumns, setVisibleColumns] = useState({
 
  ticketer: false,
  returned: false,
  reprinted: false,
  tariff: false,
  commission: false,
  total: false,
});

const toggleColumn = (column) => {
  setVisibleColumns((prev) => ({
    ...prev,
    [column]: !prev[column],
  }));
};

const getStatusBadge = (status) => {
  switch (status) {
    case "DISABLED":
      return (
        <span className="status-badge badge bg-secondary d-inline-flex align-items-center justify-content-center gap-1">
          <Ban size={14} />
          Disabled
        </span>
      );

    case "SCHEDULED":
      return (
        <span className="status-badge badge bg-info text-dark d-inline-flex align-items-center justify-content-center gap-1">
          <CalendarEvent size={14} />
          Scheduled
        </span>
      );

    case "STARTED":
      return (
        <span className="status-badge badge bg-success d-inline-flex align-items-center justify-content-center gap-1">
          <PlayCircleFill size={14} />
          Loading
        </span>
      );

    case "COMPLETED":
      return (
        <span className="status-badge badge bg-danger d-inline-flex align-items-center justify-content-center gap-1">
          <PeopleFill size={14} />
          Full
        </span>
      );

    case "CHECKEDOUT":
      return (
        <span className="status-badge badge bg-dark d-inline-flex align-items-center justify-content-center gap-1">
          <ArrowCounterclockwise size={14} />
          Checked Out
        </span>
      );

    case "PENDING":
      return (
        <span className="status-badge badge bg-warning text-dark d-inline-flex align-items-center justify-content-center gap-1">
          <HourglassSplit size={14} />
          Pending
        </span>
      );

    case "PAID":
      return (
        <span className="status-badge badge bg-primary d-inline-flex align-items-center justify-content-center gap-1">
          <CashStack size={14} />
          Paid
        </span>
      );

    default:
      return (
        <span className="status-badge badge bg-light text-dark">
          {status}
        </span>
      );
  }
};

  // ==========================
  // RETURN JSX
  // ==========================
  return (
        <div
          className="container-fluid mt-4"
            style={{
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
            }}
          >
      <div
        style={{
          flex: 1,
        }}
      >

        <Navbar />

        <div
          style={{
            padding: "50px",
          }}
        >{/* ==========================
    TABS
========================== */}
<div className="tab-navigation mb-4">

  {/* Desktop Navigation */}
  
  <div className="tab-header">
    <div className="tab-top-bar">
    <input
    type="text"
    className="form-control search-input"
    placeholder="Search Plate, Destination, Ticketer or Status..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
  <div className="tab-container">

    <button
      className={`tab-btn ${activeTab === "All" ? "active" : ""}`}
      onClick={() => setActiveTab("All")}
    >
      HOME
    </button>

    <button
      className={`tab-btn ${activeTab === "pending" ? "active" : ""}`}
      onClick={() => setActiveTab("pending")}
    >
      Pending Approval
    </button>

    <button
      className={`tab-btn ${activeTab === "paid" ? "active" : ""}`}
      onClick={() => setActiveTab("paid")}
    >
      Paid History
    </button>

  </div>


  

</div>

    {/* Right Side */}
    <div className="column-menu-wrapper">
      <button
        className="btn btn-success"
        onClick={() => setShowColumnsMenu(!showColumnsMenu)}
      >
        Columns
      </button>

      {showColumnsMenu && (
        <div className="column-dropdown shadow">
          {Object.entries({
            ticketer: "Ticketer",
            returned: "Returned",
            reprinted: "Reprinted",
            tariff: "Tariff",
            commission: "Commission",
            total: "Total",
          }).map(([key, label]) => (
            <label key={key} className="column-item">
              <input
                type="checkbox"
                checked={visibleColumns[key]}
                onChange={() => toggleColumn(key)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  </div>

  {/* Mobile Dropdown */}
  <div className="tab-dropdown">
    <select
      value={activeTab}
      onChange={(e) => setActiveTab(e.target.value)}
      className="form-select"
    >
      <option value="All">HOME</option>
      <option value="pending">Pending Approval</option>
      <option value="paid">Paid History</option>
    </select>
  </div>

</div>
{/* ==========================
    All 
========================== */}

{activeTab === "All" && (

<>

 <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

                <thead className="table-success">
                 

<tr>

<th>#</th>

<th>Plate_No</th>

<th>Destination</th>

{visibleColumns.ticketer && <th>Ticketer</th>}

<th>Booked</th>

{visibleColumns.returned && <th>Returned</th>}

{visibleColumns.reprinted && <th>Reprinted</th>}

<th>Price</th>

{visibleColumns.tariff && <th>Tariff</th>}

{visibleColumns.commission && <th>Commision</th>}


{visibleColumns.total && <th>Total</th>}

<th>Status</th>

<th>Action</th>
</tr>

</thead>

<tbody>

{loading ? (

<tr>

<td
colSpan="13"
style={{
textAlign:"center"
}}
>

Loading...

</td>

</tr>

) :

filteredAll.length===0 ? (

<tr>

<td
colSpan="13"
style={{
textAlign:"center"
}}
>

No Data

</td>

</tr>

) :

filteredAll.map((s,index)=>(

<tr key={s.id}>

<td>

{index+1}

</td>

<td>

{s.plateNumber}

</td>

<td>

{s.Destination}

</td>
{visibleColumns.ticketer && <td>
  {s.assignedTicketer
    ? s.assignedTicketer.substring(0, s.assignedTicketer.indexOf("@"))
    : ""}
</td>}

<td>

{s.soldSeats} / {s.seatCapacity}

</td>

{visibleColumns.returned && <td>{s.returnedTicket}</td>}


{visibleColumns.reprinted && <td>{s.reprintedTickets}</td>}

<td>

{s.totalPrice}

</td>

{visibleColumns.tariff && <td>{(s.soldSeats * s.totalPrice * 0.83).toFixed(2)} </td>}

{visibleColumns.commission && <td>{(s.soldSeats * s.totalPrice * 0.017).toFixed(2)}  </td>}

{visibleColumns.total && <td>{((s.soldSeats-s.returnedTicket)*s.totalPrice)}</td>}

<td>
  {getStatusBadge(s.status)}
</td>


<td>

{
  (s.status === "STARTED" || s.status === "COMPLETED") 
  ? (
      <button
        className="btn btn-primary btn-sm"
        onClick={() => checkoutSchedule(s.id)}
      >
        Checkout
      </button>
    )
  :''
}

</td>

</tr>

))

}

</tbody>

</table>

</>

)}

{/* ==========================
    PENDING APPROVALS
========================== */}

{activeTab === "pending" && (

<>

 <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

 <thead className="table-success">
                 

<tr>

<th>#</th>

<th>Plate Num</th>

<th>Destination</th>


<th>Booked</th>
{visibleColumns.returned && <th>Return</th>}
{visibleColumns.reprinted && <th>Reprint</th>}
<th>Price</th>
{visibleColumns.tariff && <th>Tariff</th>}
{visibleColumns.commission && <th>Commission</th>}


{visibleColumns.total && <th>Net</th>}

{visibleColumns.ticketer && <th>Ticketer</th>}
<th>Status</th>

<th>Action</th>

</tr>

</thead>

<tbody>

{loading ? (

<tr>

<td
colSpan="13"
style={{
textAlign:"center"
}}
>

Loading...

</td>

</tr>

) :

filteredPending.length===0 ? (

<tr>

<td
colSpan="13"
style={{
textAlign:"center"
}}
>

No Pending Requests

</td>

</tr>

) :

filteredPending.map((s,index)=>(

<tr key={s.id}>

<td>

{index+1}

</td>

<td>

{s.plateNumber}

</td>

<td>

{s.Destination}

</td>



<td>

{s.soldSeats} / {s.seatCapacity}

</td>

{visibleColumns.returned && <td>{s.returnedTicket}</td>}


{visibleColumns.reprinted && <td>{s.reprintedTickets}</td>}

<td>

{s.totalPrice}

</td>

{visibleColumns.tariff && <td>{(s.soldSeats * s.totalPrice * 0.83).toFixed(2)} </td>}

{visibleColumns.commission && <td>{(s.soldSeats * s.totalPrice * 0.017).toFixed(2)}  </td>}

{visibleColumns.total && <td>{((s.soldSeats-s.returnedTicket)*s.totalPrice)}</td>}

{visibleColumns.ticketer && <td>
  {s.assignedTicketer
    ? s.assignedTicketer.substring(0, s.assignedTicketer.indexOf("@"))
    : ""}
</td>}
<td>


<span
className="badge bg-warning"
>

{s.status}

</span>

</td>

<td>

<div
style={{
display:"flex",
gap:"5px",
justifyContent:"center"
}}
>

<div
  style={{
    display: "flex",
    gap: "5px",
    justifyContent: "center",
    flexWrap: "wrap",
  }}
>
  <button
    className="btn btn-success btn-sm"
    onClick={() => approveSchedule(s.id)}
  >
    Approve
  </button>

  <button
    className="btn btn-danger btn-sm"
    onClick={() => rejectSchedule(s.id)}
  >
    Reject
  </button>
</div>


</div>

</td>

</tr>

))

}

</tbody>

</table>

</>

)}
{/* ==========================
    PAID HISTORY
========================== */}

{activeTab === "paid" && (
  <>
    <table className="table table-bordered table-striped table-hover align-middle shadow-sm">

                <thead className="table-success">
                 
        <tr>
          <th>#</th>
          <th>Plate_No</th>
          <th>Destination</th>
          <th>Booked</th>
          <th>Return</th>
          <th>Reprint</th>
          <th>Price</th>
          <th>Net</th>
          <th>Ticketer</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {loading ? (
          <tr>
            <td
              colSpan="13"
              style={{ textAlign: "center" }}
            >
              Loading...
            </td>
          </tr>
        ) : filteredPaid.length === 0 ? (
          <tr>
            <td
              colSpan="13"
              style={{ textAlign: "center" }}
            >
              No Paid Records
            </td>
          </tr>
        ) : (
          filteredPaid.map((s, index) => (
            <tr key={s.id}>
              <td>{index + 1}</td>

             
              <td>{s.plateNumber}</td>

              <td>{s.Destination}</td>

              <td>{s.soldSeats} / {s.seatCapacity}</td>

               {visibleColumns.returned && <td>{s.returnedTicket}</td>}

             {visibleColumns.reprinted && <td>{s.reprintedTickets}</td> }

              <td>{s.totalPrice}</td>
              <td>
                  {
                   ( s.soldSeats - s.returnedTicket )*
                    s.totalPrice
                  }
                  
              </td>

             {visibleColumns.ticketer && <td>
                    {s.assignedTicketer
                      ? s.assignedTicketer.substring(0, s.assignedTicketer.indexOf("@"))
                      : ""}</td>}

              <td>
                <span className="badge bg-success">
                  {s.status}
                </span>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </>
)}
    </div>
    </div>
    </div>
  );
}
