// import React, { useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   useLocation,
// } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";

// import routes from "@/routes";
// import withTracker from "@/withTracker";
// import { config } from "@/config/env";
// import { initAuth } from "@/store/slices/authSlice";

// import "bootstrap/dist/css/bootstrap.min.css";
// import "material-icons/iconfont/filled.css";
// import "@/assets/styles/style.1.1.0.min.css";
// import "@/assets/styles/custom-layout.css";

// // react-router-dom v6 route elements no longer receive route props
// // (location/match/history) automatically the way v4/v5 did. Each route's
// // view is wrapped in withTracker's HOC, which reads `this.props.location`
// // in componentDidMount/componentDidUpdate -- so it must always receive an
// // explicit `location` prop, or it throws on mount (this previously crashed
// // the whole app with a white screen).
// //
// // `withTracker(...)` is called once per route, at module load, and stored
// // in `route.tracked` -- NOT inside a render function. Calling it during
// // render would build a brand-new HOC class on every render, which forces
// // React to unmount + remount the whole tree on every route change instead
// // of just updating it.
// const trackedRoutes = routes.map((route) => {
//   const Guard = route.guard || React.Fragment;
//   return {
//     ...route,
//     Tracked: withTracker(({ location }) => (
//       <Guard>
//         <route.layout location={location}>
//           <route.component location={location} />
//         </route.layout>
//       </Guard>
//     )),
//   };
// });

// const RouteElement = ({ Tracked }) => {
//   const location = useLocation();
//   return <Tracked location={location} />;
// };

// export default () => {
//   const dispatch = useDispatch();
//   const isInitialized = useSelector((state) => state.auth.isInitialized);

//   useEffect(() => {
//     dispatch(initAuth());
//   }, [dispatch]);

//   if (!isInitialized) {
//     return (
//       <div
//         style={{
//           padding: 40,
//           color: "red",
//           fontSize: 30,
//         }}
//       >
//         Initializing...
//       </div>
//     );
//   }

//   return (
//     <Router
//       basename={config.BASENAME}
//       future={{
//         v7_startTransition: true,
//         v7_relativeSplatPath: true,
//       }}
//     >
//       <Routes>
//         {trackedRoutes.map((route, index) => (
//           <Route
//             key={index}
//             path={route.path}
//             element={<RouteElement Tracked={route.Tracked} />}
//           />
//         ))}
//       </Routes>
//     </Router>
//   );
// };

export default function App() {
  return (
    <div
      style={{
        color: "red",
        fontSize: "40px",
        padding: "50px",
      }}
    >
      Hello from App
    </div>
  );
}
