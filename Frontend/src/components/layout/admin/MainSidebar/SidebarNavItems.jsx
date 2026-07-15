import React from "react";
import { Nav } from "shards-react";
import { useSelector } from "react-redux";

import SidebarNavItem from "./SidebarNavItem";
import SidebarAccountSection from "./SidebarAccountSection";

const SidebarNavItems = () => {
  const items = useSelector(state => state.layout.navItems);

  return (
    <div className="nav-wrapper border-right">
      <Nav className="flex-column">
        {items.map((item, idx) => (
          <SidebarNavItem key={idx} item={item} />
        ))}
      </Nav>
      <SidebarAccountSection />
    </div>
  );
};

export default SidebarNavItems;
