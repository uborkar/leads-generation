// src/components/LeadsDashboard.js
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  update,
} from "firebase/database";
import { database, app } from "../firebase";
import { useNavigate } from "react-router-dom";

const LeadsDashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <div id="wrapper" className={sidebarCollapsed ? "sidebar-toggled" : ""}>
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />
      <ContentWrapper onToggleSidebar={toggleSidebar} />
    </div>
  );
};

// Sidebar Components
const Sidebar = ({ collapsed, onToggleCollapse }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeLink, setActiveLink] = useState("Dashboard");

  const toggleDropdown = useCallback((text) => {
    setOpenDropdown((prev) => (prev === text ? null : text));
  }, []);

  const handleLinkClick = useCallback((text) => {
    setActiveLink(text);
  }, []);

  const sidebarItems = useMemo(
    () => [
      {
        type: "item",
        icon: "fas fa-fw fa-tachometer-alt",
        text: "Dashboard",
        href: "#dashboard",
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
              { text: "Task", href: "#task" },
              { text: "Quotation", href: "#quotation" },
            ],
          },
          {
            type: "collapsible",
            icon: "fas fa-fw fa-wrench",
            text: "Utilities",
            items: [
              { text: "Colors", href: "#colors" },
              { text: "Borders", href: "#borders" },
              { text: "Animations", href: "#animations" },
              { text: "Other", href: "#other" },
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
              { text: "Login", href: "#login" },
              { text: "Register", href: "#register" },
              { text: "Forgot Password", href: "#forgot-password" },
              { divider: true },
              { header: "Other Pages:" },
              { text: "404 Page", href: "#404" },
              { text: "Blank Page", href: "#blank" },
            ],
          },
          {
            type: "item",
            icon: "fas fa-fw fa-chart-area",
            text: "Charts",
            href: "#charts",
          },
          {
            type: "item",
            icon: "fas fa-fw fa-table",
            text: "Tables",
            href: "#tables",
          },
        ],
      },
    ],
    []
  );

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
              {...item}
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
                      {...subItem}
                      isOpen={openDropdown === subItem.text}
                      onToggle={() => toggleDropdown(subItem.text)}
                      activeLink={activeLink}
                      onLinkClick={handleLinkClick}
                      collapsed={collapsed}
                    />
                  ) : (
                    <NavItem
                      key={`${index}-${subIndex}`}
                      {...subItem}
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

const SidebarBrand = React.memo(() => (
  <a
    className="sidebar-brand d-flex align-items-center justify-content-center"
    href="#"
  >
    <div className="sidebar-brand-icon rotate-n-15">
      <i className="fas fa-laugh-wink"></i>
    </div>
    <div className="sidebar-brand-text mx-3">Lead Manager</div>
  </a>
));

const Divider = React.memo(({ hideOnMobile = false }) => (
  <hr
    className={`sidebar-divider ${hideOnMobile ? "d-none d-md-block" : ""}`}
  />
));

const SidebarSection = React.memo(({ title, children, collapsed }) => (
  <>
    {!collapsed && <div className="sidebar-heading">{title}</div>}
    {children}
  </>
));

const NavItem = React.memo(
  ({ icon, text, href = "#", active = false, onClick }) => (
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
  )
);

const CollapsibleNavItem = React.memo(
  ({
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
  }
);

const SidebarToggler = React.memo(({ onClick }) => (
  <div className="text-center d-none d-md-inline">
    <button
      className="rounded-circle border-0"
      id="sidebarToggle"
      onClick={onClick}
    ></button>
  </div>
));

const SidebarMessage = React.memo(
  ({ image, text, buttonText, buttonHref, collapsed }) =>
    !collapsed && (
      <div className="sidebar-card d-none d-lg-flex">
        <img className="sidebar-card-illustration mb-2" src={image} alt="..." />
        <p className="text-center mb-2">
          <strong>SB Admin Pro</strong> {text}
        </p>
        <a className="btn btn-success btn-sm" href={buttonHref}>
          {buttonText}
        </a>
      </div>
    )
);

// Content Wrapper Components
const ContentWrapper = React.memo(({ onToggleSidebar }) => (
  <div id="content-wrapper" className="d-flex flex-column">
    <MainContent onToggleSidebar={onToggleSidebar} />
    <Footer />
  </div>
));

const MainContent = React.memo(({ onToggleSidebar }) => (
  <div id="content">
    <Topbar onToggleSidebar={onToggleSidebar} />
    <LeadManagementContent />
  </div>
));

const Topbar = React.memo(({ onToggleSidebar }) => (
  <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
    <SidebarToggleTop onToggle={onToggleSidebar} />
    <SearchForm />
    <TopbarNav />
  </nav>
));

const SidebarToggleTop = React.memo(({ onToggle }) => (
  <button
    id="sidebarToggleTop"
    className="btn btn-link d-md-none rounded-circle mr-3"
    onClick={onToggle}
  >
    <i className="fa fa-bars"></i>
  </button>
));

const SearchForm = React.memo(() => (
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
));

const TopbarNav = React.memo(() => (
  <ul className="navbar-nav ml-auto">
    <SearchDropdown />
    <AlertDropdown />
    <MessageDropdown />
    <UserDropdown />
  </ul>
));

const SearchDropdown = React.memo(() => (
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
));

const AlertDropdown = React.memo(() => {
  const alerts = useMemo(
    () => [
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
    ],
    []
  );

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
});

const AlertItem = React.memo(({ icon, color, date, text }) => (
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
));

const MessageDropdown = React.memo(() => {
  const messages = useMemo(
    () => [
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
    ],
    []
  );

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
});

const MessageItem = React.memo(({ image, status, text, author, time }) => (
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
));

const UserDropdown = React.memo(() => (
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
));

const Footer = React.memo(() => (
  <footer className="sticky-footer bg-white">
    <div className="container my-auto">
      <div className="copyright text-center my-auto">
        <span>
          Copyright &copy; Lead Management System {new Date().getFullYear()}
        </span>
      </div>
    </div>
  </footer>
));

// Lead Management Components with Firebase integration
const LeadManagementContent = () => {
  const [leads, setLeads] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLead, setNewLead] = useState({
    clientName: "",
    projectName: "",
    description: "",
    referredBy: "",
    category: "Warm",
    mobileNumber: ""
  });
  const [filters, setFilters] = useState({
    strategy: "",
    dateSort: "newest",
    searchTerm: "",
  });

  // Get database reference
  const db = getDatabase(app);

  // Fetch leads from Firebase Realtime Database
  useEffect(() => {
    const leadsRef = ref(db, "leads");
    const unsubscribe = onValue(leadsRef, (snapshot) => {
      const leadsData = snapshot.val();
      if (leadsData) {
        const leadsArray = Object.keys(leadsData).map((key) => ({
          id: key,
          ...leadsData[key],
        }));
        setLeads(leadsArray);
      } else {
        setLeads([]);
      }
    });
    return () => unsubscribe();
  }, [db]);

  const handleAddLead = useCallback(
    async (e) => {
      e.preventDefault();
      
      // Validate mobile number
      if (!newLead.mobileNumber || newLead.mobileNumber.length !== 10) {
        alert("Please enter a valid 10-digit mobile number");
        return;
      }

      const now = new Date().toISOString();
      const lead = {
        clientName: newLead.clientName,
        mobileNumber: newLead.mobileNumber,
        projectName: newLead.projectName,
        description: newLead.description,
        referredBy: newLead.referredBy,
        category: newLead.category,
        date: now.split("T")[0],
        createdAt: now,
        activities: {
          [Date.now()]: {
            type: "created",
            date: now,
            notes: "Lead created",
          },
        },
      };

      try {
        // Push new lead to Realtime Database with auto-generated ID
        const newLeadRef = push(ref(db, 'leads'));
        await set(newLeadRef, lead);

        setNewLead({
          clientName: "",
          mobileNumber: "",
          projectName: "",
          description: "",
          referredBy: "",
          category: "Warm",
        });
        setShowAddForm(false);
      } catch (e) {
        console.error("Error adding lead: ", e);
        alert("Failed to add lead. Please try again.");
      }
    },
    [newLead, db]
  );

  const addActivity = useCallback(
    async (leadId, activityType, notes) => {
      const now = new Date().toISOString();
      const newActivity = {
        type: activityType,
        date: now,
        notes: notes,
      };

      try {
        const updates = {};
        updates[`leads/${leadId}/activities/${Date.now()}`] = newActivity;
        await update(ref(db), updates);
      } catch (e) {
        console.error("Error adding activity: ", e);
        alert("Failed to add activity. Please try again.");
      }
    },
    [db]
  );

  const filteredLeads = useMemo(() => {
    return leads
      .filter((lead) => {
        // Filter by strategy (category)
        if (filters.strategy && lead.category !== filters.strategy) {
          return false;
        }
        // Filter by search term
        if (filters.searchTerm) {
          const searchLower = filters.searchTerm.toLowerCase();
          return (
            lead.clientName.toLowerCase().includes(searchLower) ||
            lead.projectName.toLowerCase().includes(searchLower) ||
            (lead.description &&
              lead.description.toLowerCase().includes(searchLower)) ||
            (lead.mobileNumber &&
              lead.mobileNumber.includes(filters.searchTerm))
          );
        }
        return true;
      })
      .sort((a, b) => {
        // Sort by date
        if (filters.dateSort === "newest") {
          return new Date(b.createdAt) - new Date(a.createdAt);
        } else {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
      });
  }, [leads, filters.strategy, filters.searchTerm, filters.dateSort]);

  return (
    <div className="container-fluid">
      <PageHeader onAddLead={() => setShowAddForm(true)} />

      <FiltersSection
        filters={filters}
        onFilterChange={(newFilters) => setFilters(newFilters)}
      />

      <AddLeadModal
        show={showAddForm}
        onClose={() => setShowAddForm(false)}
        newLead={newLead}
        onNewLeadChange={(updatedLead) => setNewLead(updatedLead)}
        onSubmit={handleAddLead}
      />

      <LeadsTable leads={filteredLeads} addActivity={addActivity} />
    </div>
  );
};

const PageHeader = React.memo(({ onAddLead }) => (
  <div className="d-sm-flex align-items-center justify-content-between mb-4">
    <h1 className="h3 mb-0 text-gray-800">Lead Management</h1>
    <button
      className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
      onClick={onAddLead}
    >
      <i className="fas fa-plus fa-sm text-white-50"></i> Add New Lead
    </button>
  </div>
));

const FiltersSection = React.memo(({ filters, onFilterChange }) => (
  <div className="card shadow mb-4">
    <div className="card-header py-3">
      <h6 className="m-0 font-weight-bold text-primary">Filters</h6>
    </div>
    <div className="card-body">
      <div className="row">
        <div className="col-md-3">
          <div className="form-group">
            <label>Lead Strategy</label>
            <select
              className="form-control"
              value={filters.strategy}
              onChange={(e) =>
                onFilterChange({ ...filters, strategy: e.target.value })
              }
            >
              <option value="">All Categories</option>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Cold">Cold</option>
            </select>
          </div>
        </div>
        <div className="col-md-3">
          <div className="form-group">
            <label>Sort By Date</label>
            <select
              className="form-control"
              value={filters.dateSort}
              onChange={(e) =>
                onFilterChange({ ...filters, dateSort: e.target.value })
              }
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label>Search</label>
            <input
              type="text"
              className="form-control"
              placeholder="Search by client, project, mobile or description"
              value={filters.searchTerm}
              onChange={(e) =>
                onFilterChange({ ...filters, searchTerm: e.target.value })
              }
            />
          </div>
        </div>
      </div>
    </div>
  </div>
));

const AddLeadModal = React.memo(
  ({ show, onClose, newLead, onNewLeadChange, onSubmit }) => {
    if (!show) return null;

    return (
      <div
        className="modal fade show"
        style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Add New Lead</h5>
              <button className="close" onClick={onClose}>
                <span>&times;</span>
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={onSubmit}>
                <div className="form-group">
                  <label>Client Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={newLead.clientName}
                    onChange={(e) =>
                      onNewLeadChange({
                        ...newLead,
                        clientName: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    required
                    value={newLead.mobileNumber}
                    onChange={(e) => {
                      // Allow only numbers and limit to 10 digits
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      onNewLeadChange({ ...newLead, mobileNumber: value });
                    }}
                    maxLength={10}
                    pattern="\d{10}"
                    title="Please enter a 10-digit mobile number"
                  />
                </div>

                <div className="form-group">
                  <label>Project Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={newLead.projectName}
                    onChange={(e) =>
                      onNewLeadChange({
                        ...newLead,
                        projectName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    required
                    value={newLead.description}
                    onChange={(e) =>
                      onNewLeadChange({
                        ...newLead,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Referred By (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newLead.referredBy}
                    onChange={(e) =>
                      onNewLeadChange({
                        ...newLead,
                        referredBy: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="form-control"
                    value={newLead.category}
                    onChange={(e) =>
                      onNewLeadChange({ ...newLead, category: e.target.value })
                    }
                  >
                    <option value="Hot">Hot</option>
                    <option value="Warm">Warm</option>
                    <option value="Cold">Cold</option>
                  </select>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

const LeadsTable = React.memo(({ leads, addActivity }) => (
  <div className="card shadow mb-4">
    <div className="card-header py-3">
      <h6 className="m-0 font-weight-bold text-primary">Leads</h6>
    </div>
    <div className="card-body">
      <div className="table-responsive">
        <table className="table table-bordered" width="100%" cellSpacing="0">
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Mobile</th>
              <th>Project Name</th>
              <th>Description</th>
              <th>Date</th>
              <th>Category</th>
              <th>Referred By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length > 0 ? (
              leads.map((lead) => (
                <LeadRow key={lead.id} lead={lead} addActivity={addActivity} />
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center">
                  No leads found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
));

const LeadRow = React.memo(({ lead, addActivity }) => {
  const [showActivities, setShowActivities] = useState(false);
  const [newActivity, setNewActivity] = useState({
    type: "call",
    notes: "",
  });
  const navigate = useNavigate();

  const handleAddActivity = useCallback(
    (e) => {
      e.preventDefault();
      if (newActivity.notes.trim()) {
        addActivity(lead.id, newActivity.type, newActivity.notes);
        setNewActivity({
          type: "call",
          notes: "",
        });
      }
    },
    [addActivity, lead.id, newActivity.type, newActivity.notes]
  );

  return (
    <>
      <tr>
        <td>{lead.clientName}</td>
        <td>{lead.mobileNumber}</td>
        <td>{lead.projectName}</td>
        <td>{lead.description}</td>
        <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
        <td>
          <span className={`badge badge-${getCategoryBadgeClass(lead.category)}`}>
            {lead.category}
          </span>
        </td>
        <td>{lead.referredBy || "-"}</td>
        <td>
          <button
            className="btn btn-sm btn-info"
            onClick={() => navigate(`/leads/${lead.id}/activities`)}
          >
            View Activities
          </button>
        </td>
      </tr>
      {showActivities && (
        <tr>
          <td colSpan="7">
            <div className="timeline">
              {lead.activities &&
                Object.entries(lead.activities)
                  .sort(([aKey], [bKey]) => bKey - aKey)
                  .map(([key, activity]) => (
                    <ActivityItem key={key} activity={activity} />
                  ))}
              <ActivityForm
                newActivity={newActivity}
                onNewActivityChange={setNewActivity}
                onSubmit={handleAddActivity}
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
});

const ActivityItem = React.memo(({ activity }) => (
  <div className="timeline-item">
    <div className="timeline-icon">
      <i className={`fas fa-${getActivityIcon(activity.type)}`}></i>
    </div>
    <div className="timeline-content">
      <h6>{getActivityTitle(activity.type)}</h6>
      <p>{activity.notes}</p>
      <small className="text-muted">
        {new Date(activity.date).toLocaleString()}
      </small>
    </div>
  </div>
));

const ActivityForm = React.memo(
  ({ newActivity, onNewActivityChange, onSubmit }) => (
    <form onSubmit={onSubmit} className="mt-3">
      <div className="form-row">
        <div className="col-md-3">
          <select
            className="form-control"
            value={newActivity.type}
            onChange={(e) =>
              onNewActivityChange({ ...newActivity, type: e.target.value })
            }
          >
            <option value="call">Call</option>
            <option value="category">Category Change</option>
            <option value="reminder">Reminder</option>
            <option value="task">Task</option>
          </select>
        </div>
        <div className="col-md-7">
          <input
            type="text"
            className="form-control"
            placeholder="Notes"
            value={newActivity.notes}
            onChange={(e) =>
              onNewActivityChange({ ...newActivity, notes: e.target.value })
            }
            required
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary btn-block">
            Add
          </button>
        </div>
      </div>
    </form>
  )
);

// Helper functions
const getCategoryBadgeClass = (category) => {
  switch (category) {
    case "Hot":
      return "danger";
    case "Warm":
      return "warning";
    case "Cold":
      return "info";
    default:
      return "secondary";
  }
};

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

export default LeadsDashboard;