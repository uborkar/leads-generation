// src/components/Sidebar.js
import React, { useState, useMemo, useCallback } from "react";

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

export default Sidebar;