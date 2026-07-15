import React from "react";
import PropTypes from "prop-types";
import { Container, Row, Nav, NavItem, NavLink } from "shards-react";
import { Link } from "react-router-dom";

// react-router-dom v6's <Link> is implemented with React.forwardRef, so
// `typeof Link === "object"`. shards-react's PropTypes definition for the
// `tag` prop only recognizes `typeof === "function"` as a valid component
// reference (it predates forwardRef-based router links), so passing Link
// directly trips a spurious "Invalid prop `tag`" warning even though the
// pattern renders correctly. This plain function wrapper has
// `typeof === "function"` and satisfies the check while forwarding props
// through to Link unchanged.
const RouterLinkTag = props => <Link {...props} />;

const defaultMenuItems = [
  {
    title: "Home",
    to: "#"
  },
  {
    title: "Services",
    to: "#"
  },
  {
    title: "About",
    to: "#"
  },
  {
    title: "Products",
    to: "#"
  },
  {
    title: "Blog",
    to: "#"
  }
];

const MainFooter = ({
  contained = false,
  menuItems = defaultMenuItems,
  copyright = "Copyright © 2018 DesignRevision"
}) => (
  <footer className="main-footer d-flex p-2 px-3 bg-white border-top">
    <Container fluid={contained}>
      <Row>
        <Nav>
          {menuItems.map((item, idx) => (
            <NavItem key={idx}>
              <NavLink tag={RouterLinkTag} to={item.to}>
                {item.title}
              </NavLink>
            </NavItem>
          ))}
        </Nav>
        <span className="copyright ml-auto my-auto mr-2">{copyright}</span>
      </Row>
    </Container>
  </footer>
);

MainFooter.propTypes = {
  /**
   * Whether the content is contained, or not.
   */
  contained: PropTypes.bool,
  /**
   * The menu items array.
   */
  menuItems: PropTypes.array,
  /**
   * The copyright info.
   */
  copyright: PropTypes.string
};

export default MainFooter;
