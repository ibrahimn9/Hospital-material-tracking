import React, { useEffect, useState, useRef } from "react";
import { BarChart, MaterialStats } from "../../components";

import { useStateContext } from "../../context/StateContext";

import auth from "../../services/auth";

const Home = () => {
  const { userData, setUserData } = useStateContext();

  return <div className="p-4"></div>;
};

export default Home;
