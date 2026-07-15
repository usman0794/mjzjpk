import React, { useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { Container, Row, Col, FormInput, Button, Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from "shards-react";
import heroImg from "@/assets/images/heroImg.png";
import { useRoles } from "@/store/hooks/useRoles";

const SearchHero = ({ value, roleFilter, onRoleChange, onChange, onSubmit, hasSearchActive }) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const { types: roles } = useRoles();
  const activeRoles = roles.filter(r => String(r.status).toLowerCase() === "active");

  const handleSubmit = event => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className={`search-hero ${hasSearchActive ? 'search-hero--active' : ''}`} style={{ 
      transition: 'padding 0.5s ease-in-out, min-height 0.5s ease-in-out, margin 0.5s ease-in-out',
      paddingTop: hasSearchActive ? '0px' : undefined,
      paddingBottom: hasSearchActive ? '0px' : undefined,
      marginTop: hasSearchActive ? '-40px' : '0',
      minHeight: hasSearchActive ? 'auto' : undefined
    }}>
      <Container>
        <Row className="align-items-center">
          <Col lg="6" md="12" className="search-hero__copy text-center text-lg-left" style={{ position: 'relative' }}>
            
            {/* OLD HEADING (Visible when !hasSearchActive) */}
            <div style={{
              maxHeight: hasSearchActive ? 0 : '500px',
              opacity: hasSearchActive ? 0 : 1,
              overflow: 'hidden',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hasSearchActive ? 'translateY(-20px)' : 'translateY(0)',
              marginBottom: 0
            }}>
              <span className="search-hero__trust-badge">
                <i className="material-icons">military_tech</i>
                Trusted by 50,000+ users
              </span>

              <h1 className="page-title">
                Check any PMM, PM<br className="d-none d-md-block" />
                or User <span className="search-hero__heading-accent">before you deal</span>
              </h1>

              <p className="search-hero__subtext mb-3 mx-auto mx-lg-0" style={{ maxWidth: '500px' }}>
                Search phone numbers, usernames, IDs and links across multiple platforms.
                Stay safe, always.
              </p>
            </div>

            {/* NEW HEADING (Visible when hasSearchActive) */}
            <div style={{
              maxHeight: hasSearchActive ? '500px' : 0,
              opacity: hasSearchActive ? 1 : 0,
              overflow: 'hidden',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hasSearchActive ? 'translateY(0)' : 'translateY(20px)',
              marginBottom: hasSearchActive ? '1rem' : 0
            }}>
              <h1 className="page-title" style={{ fontSize: '2.8rem', fontWeight: '700', color: '#1a233a', marginBottom: '0.5rem' }}>
                Smart <span style={{ color: '#3d72fe' }}>Search</span>
              </h1>
              <p className="search-hero__subtext" style={{ color: '#868e96', fontSize: '1.05rem', maxWidth: '400px', marginBottom: '1rem' }}>
                Search anything across multiple platforms and get instant safety insights.
              </p>
            </div>

            {/* SEARCH FORM */}
            <form onSubmit={handleSubmit} className="search-hero__form mx-auto mx-lg-0" style={{ 
              position: 'relative', 
              zIndex: 1050,
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hasSearchActive ? 'translateX(0)' : 'translateX(0)'
            }}>
              <div className="search-hero__input-wrapper shadow-sm bg-white" style={{ 
                borderRadius: '50px', padding: '5px',
                display: 'flex'
              }}>
                <i className="material-icons text-muted ml-3" style={{ fontSize: '1.2rem' }}>search</i>
                <FormInput
                  className="search-hero__input border-0 shadow-none bg-transparent"
                  placeholder="Search name, phone, email, link, username, ID…"
                  value={value}
                  onChange={onChange}
                  style={{ fontSize: '1rem', color: '#3d5170' }}
                />
                <div className="search-hero__actions d-flex align-items-center pr-1">
                  <Dropdown open={filterOpen} toggle={() => setFilterOpen(!filterOpen)} className="mr-2">
                    <DropdownToggle theme="white" className="search-hero__filter-btn px-3 py-1 border-0 d-flex align-items-center shadow-none bg-transparent" title="Filters" style={{ height: '100%', transition: 'all 0.2s' }}>
                      <i className="material-icons text-muted mr-1" style={{ fontSize: '1.1rem' }}>layers</i>
                      <span className="text-muted" style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                        {roleFilter ? roleFilter : "All"}
                      </span>
                      <i className="material-icons text-muted ml-1" style={{ fontSize: '1.2rem' }}>arrow_drop_down</i>
                    </DropdownToggle>
                    <DropdownMenu right className="shadow border-0 mt-2" style={{ zIndex: 1050, borderRadius: '12px', minWidth: '100px' }}>
                      <DropdownItem onClick={() => onRoleChange("")} className={!roleFilter ? 'font-weight-bold text-primary' : 'text-secondary'}>All</DropdownItem>
                      {activeRoles.map(r => (
                        <DropdownItem
                          key={r.id}
                          onClick={() => onRoleChange(r.name)}
                          className={roleFilter === r.name ? 'font-weight-bold text-primary' : 'text-secondary'}
                        >
                          {r.name}
                        </DropdownItem>
                      ))}
                    </DropdownMenu>
                  </Dropdown>
                  <Button type="submit" theme="primary" className="search-hero__submit-btn px-4 d-flex align-items-center justify-content-center" style={{ borderRadius: '50px', background: 'linear-gradient(135deg, #4a6bff, #9b51e0)', border: 'none', boxShadow: '0 4px 15px rgba(74, 107, 255, 0.3)' }}>
                    <i className="material-icons mr-1" style={{ fontSize: '1rem' }}>auto_awesome</i> Search
                  </Button>
                </div>
              </div>
            </form>

            {/* OLD REPORT PROMPT (Visible when !hasSearchActive) */}
            <div style={{
              maxHeight: hasSearchActive ? 0 : '100px',
              opacity: hasSearchActive ? 0 : 1,
              overflow: 'hidden',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hasSearchActive ? 'translateY(20px)' : 'translateY(0)',
              marginTop: hasSearchActive ? 0 : '1.5rem'
            }}>
              <div className="search-hero__report-prompt d-flex align-items-center justify-content-center justify-content-lg-start" style={{ display: 'inline-flex', width: '100%' }}>
                <div className="d-flex align-items-center justify-content-center mr-2 shadow-sm" style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #3d72fe 0%, #4a6bff 100%)' }}>
                  <i className="material-icons text-white" style={{ fontSize: '1.1rem' }}>campaign</i>
                </div>
                <span className="text-muted mr-1" style={{ fontSize: '0.9rem', fontWeight: '500' }}>If you want to report a new user or blacklist,</span>
                <Link to="/add-report" className="font-weight-bold text-primary d-flex align-items-center" style={{ fontSize: '0.9rem', textDecoration: 'none' }}>
                  click here <i className="material-icons ml-1" style={{ fontSize: '1rem' }}>arrow_forward</i>
                </Link>
              </div>
            </div>


          </Col>

          <Col lg="6" md="12" className="d-none d-lg-block" style={{ position: 'relative', minHeight: '350px' }}>
            
            {/* OLD VISUAL (Visible when !hasSearchActive) */}
            <div className="search-hero__visual" style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              opacity: hasSearchActive ? 0 : 1,
              transform: hasSearchActive ? 'translateX(50px) scale(0.9)' : 'translateX(0) scale(1)',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: hasSearchActive ? 'none' : 'auto'
            }}>
              <div className="search-hero__visual-inner d-flex justify-content-center align-items-center" style={{ height: '100%' }}>
                <img src={heroImg} alt="Trust Statistics" style={{ width: '120%', maxWidth: '800px', transform: 'scale(1.25) translate(20px, 30px)', height: 'auto', objectFit: 'contain' }} />
              </div>
            </div>

            {/* NEW VISUAL (Visible when hasSearchActive) */}
            <div className="search-hero__visual" style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              opacity: hasSearchActive ? 1 : 0,
              transform: hasSearchActive ? 'translateX(0) scale(1)' : 'translateX(50px) scale(0.9)',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: hasSearchActive ? 'auto' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{ position: 'relative', width: '300px', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Glowing background */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '180px', height: '180px', background: 'radial-gradient(circle, rgba(74, 107, 255, 0.6) 0%, rgba(74, 107, 255, 0) 70%)', filter: 'blur(20px)', zIndex: 1 }}></div>
                
                {/* Center Circle */}
                <div className="bg-white shadow-lg d-flex align-items-center justify-content-center" style={{ width: '120px', height: '120px', borderRadius: '50%', zIndex: 2, position: 'relative', border: '8px solid rgba(255, 255, 255, 0.5)', backgroundClip: 'padding-box' }}>
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #4a6bff, #9b51e0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="material-icons text-white" style={{ fontSize: '3rem' }}>search</i>
                  </div>
                </div>
                
                {/* Orbit Rings */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '260px', height: '260px', borderRadius: '50%', border: '1px dashed #e1e5eb', zIndex: 0 }}></div>
                
                {/* Floating Icons */}
                <div className="bg-white shadow-sm d-flex align-items-center justify-content-center" style={{ position: 'absolute', top: '20px', left: '40px', width: '40px', height: '40px', borderRadius: '50%', zIndex: 3 }}>
                  <i className="material-icons" style={{ fontSize: '1.2rem', color: '#25D366' }}>chat</i>
                </div>
                <div className="bg-white shadow-sm d-flex align-items-center justify-content-center" style={{ position: 'absolute', top: '40px', right: '30px', width: '45px', height: '45px', borderRadius: '50%', zIndex: 3 }}>
                  <i className="material-icons" style={{ fontSize: '1.4rem', color: '#1877f2' }}>facebook</i>
                </div>
                <div className="bg-white shadow-sm d-flex align-items-center justify-content-center" style={{ position: 'absolute', bottom: '60px', left: '20px', width: '45px', height: '45px', borderRadius: '50%', zIndex: 3 }}>
                  <i className="material-icons" style={{ fontSize: '1.4rem', color: '#0088cc' }}>telegram</i>
                </div>
                <div className="bg-white shadow-sm d-flex align-items-center justify-content-center" style={{ position: 'absolute', bottom: '80px', right: '40px', width: '35px', height: '35px', borderRadius: '50%', zIndex: 3 }}>
                  <i className="material-icons" style={{ fontSize: '1.1rem', color: '#e4405f' }}>local_parking</i>
                </div>
              </div>
            </div>

          </Col>
        </Row>
      </Container>
    </div>
  );
};

SearchHero.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSubmit: PropTypes.func
};

export default SearchHero;
