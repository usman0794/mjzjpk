import React from "react";
import { Nav } from "shards-react";

import Notifications from "@/components/layout/MainNavbar/NavbarNav/Notifications";
import UserActions from "@/components/layout/MainNavbar/NavbarNav/UserActions";

export default () => (
  <Nav navbar className="flex-row align-items-center flex-shrink-0 h-100">
    <Notifications />
    <UserActions />
  </Nav>
);
