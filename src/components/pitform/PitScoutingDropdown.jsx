import "./PitScoutingDropdown.css";
// import { Textfit } from "react-textfit";

function PitScoutingDropdown({ value, onChange, name }) {
  return (
    <div id="archetype">
      <p id="dtext" className="textDropdown animated-text">
        Archetype
      </p>
      <select
        className="textDropdown dropdown animated-text"
        name={name}
        value={value}
        onChange={onChange}
      >
        <option>Select</option>
        <option>Blockers/defenders</option>
        <option>Big Dumper</option>
        <option>Mobile shooter</option>
      </select>
    </div>
  );
}

export default PitScoutingDropdown;
