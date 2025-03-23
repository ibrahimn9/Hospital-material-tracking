import React, { useEffect, useState } from "react";
import { useList } from "../../hooks/useResource";
import { BarChart, MaterialStats, MaterialTable, UserTable } from "../../components";
import { BsPcDisplay } from "react-icons/bs";
import { RiPrinterFill } from "react-icons/ri";
import { IoTv } from "react-icons/io5";
import { HiServerStack } from "react-icons/hi2";
import { FaPlus } from "react-icons/fa6";

const UserManagment = () => {
  // fetch materials

  const { data: users = [] } = useList("comptes");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion des Utilisateurs</h1>
      <UserTable users={users} />
    </div>
  );
};

export default UserManagment;
