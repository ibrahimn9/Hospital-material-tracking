import React from "react";
import { pictureOf, stateOf } from "../constants/materials";

const MaterialItem = ({ material }) => {
  return (
    <div className="bg-white shadow-md rounded-md flex flex-col items-center overflow-hidden">
      <img src={pictureOf(material.type)} className="w-[180px] h-[180px]" />
      <div className="w-full bg-gray-200 flex justify-between items-center p-2">
        <p className="font-medium">{material.materialName}</p>
        <div
          className="px-2 py-1 rounded-md font-normal text-sm text-white"
          style={{ backgroundColor: stateOf(material.State?.stateName).color }}
        >
          {stateOf(material.State?.stateName).label}
        </div>
      </div>
    </div>
  );
};

export default MaterialItem;
