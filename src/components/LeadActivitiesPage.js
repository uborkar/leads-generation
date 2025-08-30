import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getDatabase, ref, onValue, push, set } from "firebase/database";
import { app } from "../firebase";

const LeadActivitiesPage = () => {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [newActivity, setNewActivity] = useState({
    type: "reminder",
    date: "",
    notes: "",
  });

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  useEffect(() => {
    const db = getDatabase(app);
    const leadRef = ref(db, `leads/${leadId}`);

    const unsubscribe = onValue(leadRef, (snapshot) => {
      const leadData = snapshot.val();
      if (leadData) {
        setLead({
          id: leadId,
          ...leadData,
          activities: leadData.activities
            ? Object.entries(leadData.activities).sort(
                ([aKey], [bKey]) => bKey - aKey
              )
            : [],
        });
      } else {
        setLead(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [leadId]);

  function ActivityItem({ activity }) {
    useEffect(() => {
      if (activity.type === "reminder") {
        const reminderTime = new Date(activity.date).getTime();
        const now = Date.now();
        const delay = reminderTime - now;

        if (delay > 0) {
          const timer = setTimeout(() => {
            alert(`Reminder: ${activity.notes || "You have a reminder!"}`);
          }, delay);

          return () => clearTimeout(timer); // Cleanup on unmount
        }
      }
    }, [activity]);
  }

  const handleAddActivity = async () => {
    if (!newActivity.date || !newActivity.notes.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      const db = getDatabase(app);
      const activitiesRef = ref(db, `leads/${leadId}/activities/${Date.now()}`);

      await set(activitiesRef, {
        type: newActivity.type,
        date: new Date(newActivity.date).toISOString(),
        notes: newActivity.notes.trim(),
        createdAt: new Date().toISOString(),
      });

      setShowActivityForm(false);
      setNewActivity({
        type: "reminder",
        date: "",
        notes: "",
      });
    } catch (error) {
      console.error("Error adding activity:", error);
      alert("Failed to add activity");
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!lead) {
    return <div>Lead not found</div>;
  }

  return (
    <div
      id="wrapper"
      className={`$sidebarCollapsed ? "sidebar-toggled" : "" full-width`}
    >
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
      <div
        id="content-wrapper"
        className="d-flex flex-column container-fluid custom-wrapper"
      >
        <div id="content">
          <Topbar onToggleSidebar={toggleSidebar} />
          <div className="container-fluid">
            <div className="d-sm-flex align-items-center justify-content-between mb-4">
              <h1 className="h3 mb-0 text-gray-800">
                Activities for {lead.clientName}
              </h1>
              <button
                className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
                onClick={() => navigate(-1)}
              >
                <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back
                to Leads
              </button>
            </div>

            <div className="card shadow mb-4">
              <div className="card-header py-3">
                <h6 className="m-0 font-weight-bold text-primary">
                  Lead Details
                </h6>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <p>
                      <strong>Client:</strong> {lead.clientName}
                    </p>
                    <p>
                      <strong>Mobile:</strong> {lead.mobileNumber}
                    </p>
                    <p>
                      <strong>Project:</strong> {lead.projectName}
                    </p>
                  </div>
                  <div className="col-md-6">
                    <p>
                      <strong>Category:</strong> {lead.category}
                    </p>
                    <p>
                      <strong>Referred By:</strong> {lead.referredBy || "-"}
                    </p>
                    <p>
                      <strong>Created:</strong>{" "}
                      {new Date(lead.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {showActivityForm && (
              <div
                className="modal show"
                style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", width: "100%"}}
              >
                <div className="modal-dialog">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Add New Activity</h5>
                      <button
                        type="button"
                        className="close"
                        onClick={() => setShowActivityForm(false)}
                      >
                        <span>&times;</span>
                      </button>
                    </div>
                    <div className="modal-body">
                      <div className="form-group">
                        <label>Activity Type</label>
                        <select
                          className="form-control"
                          value={newActivity.type}
                          onChange={(e) =>
                            setNewActivity({
                              ...newActivity,
                              type: e.target.value,
                            })
                          }
                        >
                          <option value="reminder">Reminder</option>
                          <option value="task">Task</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Date & Time</label>
                        <input
                          type="datetime-local"
                          className="form-control"
                          value={newActivity.date}
                          onChange={(e) =>
                            setNewActivity({
                              ...newActivity,
                              date: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Notes</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={newActivity.notes}
                          onChange={(e) =>
                            setNewActivity({
                              ...newActivity,
                              notes: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowActivityForm(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAddActivity}
                      >
                        Save Activity
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="card shadow mb-4 container-fluid" >
              <div className="card-header py-3 d-flex justify-content-between align-items-center">
                <h6 className="m-0 font-weight-bold text-primary">
                  Activities
                </h6>
                <button
                  className="btn btn-sm btn-primary shadow-sm"
                  onClick={() => setShowActivityForm(true)}
                >
                  <i className="fas fa-plus fa-sm text-white-50"></i> Add New
                  Activity
                </button>
              </div>
              <div className="card-body">
                {lead.activities.length > 0 ? (
                  <div className="timeline">
                    {lead.activities.map(([key, activity, activities]) => (
                      <div key={key} className="timeline-item">
                        <div className="timeline-icon">
                          <i
                            className={`fas fa-${getActivityIcon(
                              activity.type
                            )}`}
                          ></i>
                        </div>
                        <div className="timeline-content">
                          <h6>{getActivityTitle(activity.type)}</h6>

                          {/* <p>{activity.notes}</p> */}
                          {/* {activities.map((activity, index) => (
                            <ActivityItem key={index} activity={activity} />
                          ))} */}

                          {

                          function ActivityList({ activities }) {
  return (
    <div>
      {activities.map((activity, index) => (
        <ActivityItem key={index} activity={activity} />
      ))}
    </div>
  );
}
                          }


                          {activity.type === "reminder" ||
                          activity.type === "task" ? (
                            <>
                              <small className="text-muted">
                                Reminder Time:{" "}
                                {new Date(activity.date).toLocaleString()}
                              </small>
                            </>
                          ) : (
                            <small className="text-muted">
                              {new Date(activity.date).toLocaleString()}
                            </small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No activities found for this lead.</p>
                )}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

// Sidebar Components
const Sidebar = ({ collapsed, onToggleCollapse }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeLink, setActiveLink] = useState("Dashboard");

  const toggleDropdown = (text) => {
    setOpenDropdown((prev) => (prev === text ? null : text));
  };

  const handleLinkClick = (text) => {
    setActiveLink(text);
  };

  const sidebarItems = [
    {
      type: "item",
      icon: "fas fa-fw fa-tachometer-alt",
      text: "Dashboard",
      href: "/dashboard",
    },
    {
      type: "section",
      title: "Interface",
      items: [
        {
          type: "collapsible",
          icon: "fas fa-fw fa-cog",
          text: "Components",
          items: [
            { text: "Reminder", href: "/reminder" },
            { text: "Task", href: "/task" },
            { text: "Quotation", href: "/quotation" },
          ],
        },
        {
          type: "collapsible",
          icon: "fas fa-fw fa-wrench",
          text: "Utilities",
          items: [
            { text: "Colors", href: "/colors" },
            { text: "Borders", href: "/borders" },
            { text: "Animations", href: "/animations" },
            { text: "Other", href: "/other" },
          ],
        },
      ],
    },
    {
      type: "section",
      title: "Addons",
      items: [
        {
          type: "collapsible",
          icon: "fas fa-fw fa-folder",
          text: "Pages",
          items: [
            { header: "Login Screens:" },
            { text: "Login", href: "/login" },
            { text: "Register", href: "/register" },
            { text: "Forgot Password", href: "/forgot-password" },
            { divider: true },
            { header: "Other Pages:" },
            { text: "404 Page", href: "/404" },
            { text: "Blank Page", href: "/blank" },
          ],
        },
        {
          type: "item",
          icon: "fas fa-fw fa-chart-area",
          text: "Charts",
          href: "/charts",
        },
        {
          type: "item",
          icon: "fas fa-fw fa-table",
          text: "Tables",
          href: "/tables",
        },
      ],
    },
  ];

  return (
    <ul
      className={`navbar-nav bg-gradient-primary sidebar sidebar-dark accordion ${
        collapsed ? "toggled" : ""
      }`}
      id="accordionSidebar"
    >
      <SidebarBrand />
      <Divider />

      {sidebarItems.map((item, index) => {
        if (item.type === "item") {
          return (
            <NavItem
              key={index}
              icon={item.icon}
              text={item.text}
              href={item.href}
              active={activeLink === item.text}
              onClick={() => handleLinkClick(item.text)}
            />
          );
        } else if (item.type === "section") {
          return (
            <React.Fragment key={index}>
              <SidebarSection title={item.title} collapsed={collapsed}>
                {item.items.map((subItem, subIndex) =>
                  subItem.type === "collapsible" ? (
                    <CollapsibleNavItem
                      key={`${index}-${subIndex}`}
                      icon={subItem.icon}
                      text={subItem.text}
                      items={subItem.items}
                      isOpen={openDropdown === subItem.text}
                      onToggle={() => toggleDropdown(subItem.text)}
                      activeLink={activeLink}
                      onLinkClick={handleLinkClick}
                      collapsed={collapsed}
                    />
                  ) : (
                    <NavItem
                      key={`${index}-${subIndex}`}
                      icon={subItem.icon}
                      text={subItem.text}
                      href={subItem.href}
                      active={activeLink === subItem.text}
                      onClick={() => handleLinkClick(subItem.text)}
                    />
                  )
                )}
              </SidebarSection>
              <Divider />
            </React.Fragment>
          );
        }
        return null;
      })}

      <SidebarToggler onClick={onToggleCollapse} />
    </ul>
  );
};

const SidebarBrand = () => (
  <a
    className="sidebar-brand d-flex align-items-center justify-content-center"
    href="/"
  >
    <div className="sidebar-brand-icon rotate-n-15">
      <i className="fas fa-laugh-wink"></i>
    </div>
    <div className="sidebar-brand-text mx-3">Lead Manager</div>
  </a>
);

const Divider = ({ hideOnMobile = false }) => (
  <hr
    className={`sidebar-divider ${hideOnMobile ? "d-none d-md-block" : ""}`}
  />
);

const SidebarSection = ({ title, children, collapsed }) => (
  <>
    {!collapsed && <div className="sidebar-heading">{title}</div>}
    {children}
  </>
);

const NavItem = ({ icon, text, href = "#", active = false, onClick }) => (
  <li className={`nav-item ${active ? "active" : ""}`}>
    <a
      className="nav-link"
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
    >
      <i className={icon}></i>
      <span>{text}</span>
    </a>
  </li>
);

const CollapsibleNavItem = ({
  icon,
  text,
  items,
  isOpen,
  onToggle,
  activeLink,
  onLinkClick,
  collapsed,
}) => {
  const itemId = `collapse${text.replace(/\s+/g, "")}`;

  return (
    <li className="nav-item">
      <a
        className={`nav-link ${!isOpen ? "collapsed" : ""}`}
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onToggle();
        }}
        aria-expanded={isOpen}
        aria-controls={itemId}
      >
        <i className={icon}></i>
        <span>{text}</span>
      </a>
      <div
        id={itemId}
        className={`collapse ${isOpen ? "show" : ""}`}
        aria-labelledby={`heading${text.replace(/\s+/g, "")}`}
        data-parent="#accordionSidebar"
      >
        <div className="bg-white py-2 collapse-inner rounded">
          {items.map((item, index) =>
            item.header ? (
              !collapsed && (
                <h6 key={index} className="collapse-header">
                  {item.header}
                </h6>
              )
            ) : item.divider ? (
              <div key={index} className="collapse-divider"></div>
            ) : (
              <a
                key={index}
                className={`collapse-item ${
                  activeLink === item.text ? "active" : ""
                }`}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onLinkClick(item.text);
                }}
              >
                {item.text}
              </a>
            )
          )}
        </div>
      </div>
    </li>
  );
};

const SidebarToggler = ({ onClick }) => (
  <div className="text-center d-none d-md-inline">
    <button
      className="rounded-circle border-0"
      id="sidebarToggle"
      onClick={onClick}
    ></button>
  </div>
);

const Topbar = ({ onToggleSidebar }) => (
  <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
    <SidebarToggleTop onToggle={onToggleSidebar} />
    <SearchForm />
    <TopbarNav />
  </nav>
);

const SidebarToggleTop = ({ onToggle }) => (
  <button
    id="sidebarToggleTop"
    className="btn btn-link d-md-none rounded-circle mr-3"
    onClick={onToggle}
  >
    <i className="fa fa-bars"></i>
  </button>
);

const SearchForm = () => (
  <form className="d-none d-sm-inline-block form-inline mr-auto ml-md-3 my-2 my-md-0 mw-100 navbar-search">
    <div className="input-group">
      <input
        type="text"
        className="form-control bg-light border-0 small"
        placeholder="Search for..."
      />
      <div className="input-group-append">
        <button className="btn btn-primary" type="button">
          <i className="fas fa-search fa-sm"></i>
        </button>
      </div>
    </div>
  </form>
);

const TopbarNav = () => (
  <ul className="navbar-nav ml-auto">
    <SearchDropdown />
    <AlertDropdown />
    <MessageDropdown />
    <UserDropdown />
  </ul>
);

const SearchDropdown = () => (
  <li className="nav-item dropdown no-arrow d-sm-none">
    <a
      className="nav-link dropdown-toggle"
      href="#"
      id="searchDropdown"
      role="button"
      data-toggle="dropdown"
    >
      <i className="fas fa-search fa-fw"></i>
    </a>
    <div
      className="dropdown-menu dropdown-menu-right p-3 shadow animated--grow-in"
      aria-labelledby="searchDropdown"
    >
      <form className="form-inline mr-auto w-100 navbar-search">
        <div className="input-group">
          <input
            type="text"
            className="form-control bg-light border-0 small"
            placeholder="Search for..."
          />
          <div className="input-group-append">
            <button className="btn btn-primary" type="button">
              <i className="fas fa-search fa-sm"></i>
            </button>
          </div>
        </div>
      </form>
    </div>
  </li>
);

const AlertDropdown = () => {
  const alerts = [
    {
      icon: "fas fa-file-alt",
      color: "primary",
      date: "December 12, 2019",
      text: "A new monthly report is ready to download!",
    },
    {
      icon: "fas fa-donate",
      color: "success",
      date: "December 7, 2019",
      text: "$290.29 has been deposited into your account!",
    },
    {
      icon: "fas fa-exclamation-triangle",
      color: "warning",
      date: "December 2, 2019",
      text: "Spending Alert: We've noticed unusually high spending for your account.",
    },
  ];

  return (
    <li className="nav-item dropdown no-arrow mx-1">
      <a
        className="nav-link dropdown-toggle"
        href="#"
        id="alertsDropdown"
        role="button"
        data-toggle="dropdown"
      >
        <i className="fas fa-bell fa-fw"></i>
        <span className="badge badge-danger badge-counter">3+</span>
      </a>
      <div
        className="dropdown-list dropdown-menu dropdown-menu-right shadow animated--grow-in"
        aria-labelledby="alertsDropdown"
      >
        <h6 className="dropdown-header">Alerts Center</h6>
        {alerts.map((alert, index) => (
          <AlertItem key={index} {...alert} />
        ))}
        <a className="dropdown-item text-center small text-gray-500" href="#">
          Show All Alerts
        </a>
      </div>
    </li>
  );
};

const AlertItem = ({ icon, color, date, text }) => (
  <a className="dropdown-item d-flex align-items-center" href="#">
    <div className="mr-3">
      <div className={`icon-circle bg-${color}`}>
        <i className={`${icon} text-white`}></i>
      </div>
    </div>
    <div>
      <div className="small text-gray-500">{date}</div>
      <span className="font-weight-bold">{text}</span>
    </div>
  </a>
);

const MessageDropdown = () => {
  const messages = [
    {
      image: "img/undraw_profile_1.svg",
      status: "success",
      text: "Hi there! I am wondering if you can help me with a problem I've been having.",
      author: "Emily Fowler",
      time: "58m",
    },
    {
      image: "img/undraw_profile_2.svg",
      text: "I have the photos that you ordered last month, how would you like them sent to you?",
      author: "Jae Chun",
      time: "1d",
    },
    {
      image: "img/undraw_profile_3.svg",
      status: "warning",
      text: "Last month's report looks great, I am very happy with the progress so far, keep up the good work!",
      author: "Morgan Alvarez",
      time: "2d",
    },
    {
      image: "https://source.unsplash.com/Mv9hjnEUHR4/60x60",
      status: "success",
      text: "Am I a good boy? The reason I ask is because someone told me that people say this to all dogs, even if they aren't good...",
      author: "Chicken the Dog",
      time: "2w",
    },
  ];

  return (
    <li className="nav-item dropdown no-arrow mx-1">
      <a
        className="nav-link dropdown-toggle"
        href="#"
        id="messagesDropdown"
        role="button"
        data-toggle="dropdown"
      >
        <i className="fas fa-envelope fa-fw"></i>
        <span className="badge badge-danger badge-counter">7</span>
      </a>
      <div
        className="dropdown-list dropdown-menu dropdown-menu-right shadow animated--grow-in"
        aria-labelledby="messagesDropdown"
      >
        <h6 className="dropdown-header">Message Center</h6>
        {messages.map((message, index) => (
          <MessageItem key={index} {...message} />
        ))}
        <a className="dropdown-item text-center small text-gray-500" href="#">
          Read More Messages
        </a>
      </div>
    </li>
  );
};

const MessageItem = ({ image, status, text, author, time }) => (
  <a className="dropdown-item d-flex align-items-center" href="#">
    <div className="dropdown-list-image mr-3">
      <img className="rounded-circle" src={image} alt="..." />
      {status && <div className={`status-indicator bg-${status}`}></div>}
    </div>
    <div className={status ? "font-weight-bold" : ""}>
      <div className="text-truncate">{text}</div>
      <div className="small text-gray-500">
        {author} · {time}
      </div>
    </div>
  </a>
);

const UserDropdown = () => (
  <>
    <div className="topbar-divider d-none d-sm-block"></div>
    <li className="nav-item dropdown no-arrow">
      <a
        className="nav-link dropdown-toggle"
        href="#"
        id="userDropdown"
        role="button"
        data-toggle="dropdown"
      >
        <span className="mr-2 d-none d-lg-inline text-gray-600 small">
          Infoyashonand
        </span>
        <img
          className="img-profile rounded-circle"
          src="/assets/img/undraw_profile_2.svg"
          alt="Profile"
        />
      </a>
      <div
        className="dropdown-menu dropdown-menu-right shadow animated--grow-in"
        aria-labelledby="userDropdown"
      >
        <a className="dropdown-item" href="#">
          <i className="fas fa-user fa-sm fa-fw mr-2 text-gray-400"></i>
          Profile
        </a>
        <a className="dropdown-item" href="#">
          <i className="fas fa-cogs fa-sm fa-fw mr-2 text-gray-400"></i>
          Settings
        </a>
        <a className="dropdown-item" href="#">
          <i className="fas fa-list fa-sm fa-fw mr-2 text-gray-400"></i>
          Activity Log
        </a>
        <div className="dropdown-divider"></div>
        <a
          className="dropdown-item"
          href="#"
          data-toggle="modal"
          data-target="#logoutModal"
        >
          <i className="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"></i>
          Logout
        </a>
      </div>
    </li>
  </>
);

const Footer = () => (
  <footer className="sticky-footer bg-white">
    <div className="container my-auto">
      <div className="copyright text-center my-auto">
        <span>
          Copyright &copy; Lead Management System {new Date().getFullYear()}
        </span>
      </div>
    </div>
  </footer>
);

// Helper functions
const getActivityIcon = (type) => {
  switch (type) {
    case "call":
      return "phone";
    case "category":
      return "tags";
    case "reminder":
      return "bell";
    case "task":
      return "tasks";
    case "created":
      return "plus";
    default:
      return "circle";
  }
};

const getActivityTitle = (type) => {
  switch (type) {
    case "call":
      return "Call";
    case "category":
      return "Category Changed";
    case "reminder":
      return "Reminder Set";
    case "task":
      return "Task Created";
    case "created":
      return "Lead Created";
    default:
      return "Activity";
  }
};

export default LeadActivitiesPage;
