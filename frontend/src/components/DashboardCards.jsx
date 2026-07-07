import React from "react";
import {
  Building,
  People,
  Signpost,
  BusFront,
  TicketPerforated,
  CashStack,
  PersonBadge,
  BarChartFill,
} from "react-bootstrap-icons";

export default function DashboardCards({
  stations = [],
  managers = [],
  routes = [],
  vehicles = [],
  staff = [],
  revenue = 0,
  tickets = 0,
}) {
  const iconSize = 34;

  const dashboardCards = [
    {
      title: "Stations",
      value: stations.length.toLocaleString(),
      icon: <Building size={iconSize} />,
      color: "dark",
    },
    {
      title: "Managers",
      value: managers.length.toLocaleString(),
      icon: <People size={iconSize} />,
      color: "dark",
    },
    {
      title: "Routes",
      value: routes.length.toLocaleString(),
      icon: <Signpost size={iconSize} />,
      color: "dark",
    },
    {
      title: "Vehicles",
      value: vehicles.length.toLocaleString(),
      icon: <BusFront size={iconSize} />,
      color: "dark",
    },
    {
      title: "Staff",
      value: staff.length.toLocaleString(),
      icon: <PersonBadge size={iconSize} />,
      color: "dark",
    },
    {
      title: "Tickets Sold",
      value: Number(tickets).toLocaleString(),
      icon: <TicketPerforated size={iconSize} />,
      color: "dark",
    },
    {
      title: "Revenue",
      value: `${Number(revenue).toLocaleString()} ETB`,
      icon: <CashStack size={iconSize} />,
      color: "dark",
    },
    {
      title: "Reports",
      value: "Open",
      icon: <BarChartFill size={iconSize} />,
      color: "dark",
    },
  ];

  return (
    <div
      className="row g-4 mb-4"
      style={{
        marginLeft: "40px",
        marginRight: "40px",
      }}
    >
      {dashboardCards.map((card) => (
        <div
          key={card.title}
          className="col-xl-3 col-lg-4 col-md-6 col-sm-12"
        >
          <div className={`stat-card ${card.color}`}>
            <div className="card-top">
              <span className="card-title">{card.title}</span>

              <div className="card-icon">
                {card.icon}
              </div>
            </div>

            <div className="card-value">
              {card.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}