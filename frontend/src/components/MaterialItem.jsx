import { Link } from "react-router-dom";
import { pictureOf, stateOf } from "../constants/materials";
import { locationOf } from "../utils/location";

/**
 * A piece of equipment as a card: picture, name, state and room. With `to`,
 * the card opens the item's page.
 */
const MaterialItem = ({ material, to }) => {
  const state = stateOf(material.State?.stateName);
  const { room } = locationOf(material);
  const name = to ? (
    <Link to={to} className="text-primary hover:underline">
      {material.materialName}
    </Link>
  ) : (
    material.materialName
  );
  return (
    <article className="bg-white shadow-md rounded-md flex flex-col overflow-hidden">
      <img src={pictureOf(material.type)} alt="" className="w-40 h-40 object-contain self-center" />
      <div className="bg-gray-100 p-3">
        <div className="flex justify-between items-center gap-2">
          <h2 className="font-medium">{name}</h2>
          <span
            className="px-2 py-1 rounded-md text-sm text-white whitespace-nowrap"
            style={{ backgroundColor: state.color }}
          >
            {state.label}
          </span>
        </div>
        <p className="text-sm text-gray-600">
          {material.model} · {room}
        </p>
      </div>
    </article>
  );
};

export default MaterialItem;
