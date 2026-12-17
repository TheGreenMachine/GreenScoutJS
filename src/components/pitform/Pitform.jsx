
import "./PitScouting.css";
import { useState, useEffect, useCallback } from "react";
import NavComponent from "../NavComponent";
import Autocheck from "../matchform/auto/autocheck/Autocheck";
import Autocounter from "../matchform/auto/autocounter/Autocounter";
import NumberSlider from "./PitScoutingNumberSlider"
import TriggerButton from "../matchform/climbing-timer/TriggerButton";
import SubmitButton from "../matchform/submitbuttons/SubmitButton";
import ReplayButton from "../matchform/submitbuttons/ReplayButton";
import { submitMatchform } from "../../api";
import { useNavigate } from "react-router-dom";
import Slider from "../matchform/auto/slider/Slider";
import CycleSlider from "./CycleSlider"
import CollapsibleDropdown from "../matchform//auto/collapsible-div/CollapsibleDropdown";
import PitScoutingDropdown from "./PitScoutingDropdown"

const defaultFormData = {

// 1. Archetypes (turret, push, bulk?)
// 2. Cycle time (slider 1-10 +)
// 3. Accuracy on a slider 50% and up
// 4. Points in sets of 10, 40-140+
// 5. Auto?
// 6. Anything interesting ? Text box

  team: "",
  botArchetype: "",
  canAuto: false,
  hangAuto: false,
  // autoScores: undefined,
  // autoMisses: undefined,
  // autoEjects: undefined,
  // autoHPAccuracy: 0,
  // autoRobotAccuracy: 0,
  //autoWon: false,
  //collectNeutral: false,
  //collectHp: false,
  //fuelCapacity: "0",
  climbTimer: 0.0,
  teleAvg: 0,
  cycleTime: 0,
  botType: "",
  autoNotes: "",
  teleNotes: "",
  perfNotes: "",
  eventsNotes: "",
  commentsNotes: "",
  replayed: false,
};

function AnimatedSpan({ children }) {
  if (document.documentElement.dataset.animated == "1") {
    return <span className="animated-border-input">{children}</span>;
  }
  return children;
}

function Pitform() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(defaultFormData);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [time, setTime] = useState(0);

  const firstCount = "Scores";
  const secondCount = "Misses";
  const thirdCount = "Ejects";

  const [isRunning, setIsRunning] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const toggleStopwatch = (event) => {
    if (event) event.preventDefault();
    setIsRunning(!isRunning);
  };

  const triggerReset = (event) => {
    if (event) event.preventDefault();
    if (confirm("Reset The Climber?")) {
      setTime(0);
      setResetKey((prev) => prev + 1);
      setIsRunning(false);
      setFormData({
        ...formData,
        climbTimer: 0.0,
      });
    }
  };

  const compileAndCache = useCallback(
    (cacheLocation, replace) => {
      // fallback is the value to be used if a number cant be found in the form data/string
      const prettyInt = (str, fallback = 1) => {
        const parsed = parseInt(String(str ?? "").replace(/[^\d]/g, ""), 10);
        return Number.isNaN(parsed) ? fallback : parsed;
      };

      // fallback is the value to be used if a number cant be found in the form data/string
      const prettyFloat = (val, fallback = 0) => {
        const parsed = parseFloat(String(val ?? "").replace(/[^\d.]/g, ""));
        return Number.isNaN(parsed) ? fallback : parsed;
      };

      const dataToSubmit = {
        team: prettyInt(formData.team, 1),
        match: {
        
          isReplay: !!formData.replayed,
        },
      
        auto: {
          canAuto: !!formData.canAuto,
          hangAuto: !!formData.hangAuto,
        },
        teleop: {
          teleAvg: prettyInt(formData.teleAvg, 0),    
          botType: String(formData.botType ?? ""),
        },
        
        notes: {
          autoNotes: String(formData.autoNotes ?? ""),
          teleNotes: String(formData.teleNotes ?? ""),
          commentsNotes: String(formData.commentsNotes ?? ""),
        },

        rescouting: !!formData.replayed,
      };

      const jsonString = JSON.stringify(dataToSubmit, null, 2);

      const cacheKey = `team_${formData.team}_${Date.now()}`;
  
      if (replace) {
        const newCacheEntry = {
          key: cacheKey,
          timestamp: Date.now(),
          data: formData,
        };

        localStorage.removeItem(cacheLocation);
        localStorage.setItem(cacheLocation, JSON.stringify(newCacheEntry));
      } else {
        try {
          const existingCache = JSON.parse(
            localStorage.getItem(cacheLocation) || "[]",
          );
          existingCache.push({
            key: cacheKey,
            timestamp: Date.now(),
            data: dataToSubmit,
          });
          localStorage.setItem(cacheLocation, JSON.stringify(existingCache));
        } catch (err) {
          console.warn("Failed to cache form data:", err);
        }
      }

      return jsonString;
    },
    [formData],
  );

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  const submitAll = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isSubmitting) return;

    if (formData.team === "") {
      alert("Fill in the Team Number");
    } else if (!Number.isInteger(parseInt(formData.team))) {
      alert("Fill in the Team Number with an Integer");
    } else {
      setIsSubmitting(true);
      localStorage.removeItem("tempPitFormCache");

      let jsonString = compileAndCache("pitFormCache", false);

      navigate("/home");

      if (localStorage.getItem("guest_mode") === "false") {
        submitMatchform(jsonString).catch((err) => {
          console.error("Submission failed:", err);
        });
      }
    }
  };

  return (
    <span id="body">
      <NavComponent></NavComponent>
      <span id="form">
        <form id="formBody" className="formElement">
          <div className="sectionBox animated-border auto-margin-top">
            <div className="child headparent">
              <h1 className="header animated-text">Match Info</h1>
     
            <AnimatedSpan>
              <input
                placeholder="Team #"
                type="number"
                onWheel={(e) => e.target.blur()}
                step="1"
                className="child backgroundcolorfilled animated-text"
                id="teamNum"
                name="team"
                value={formData.team}
                onChange={handleChange}
              />
            </AnimatedSpan>

            <PitScoutingDropdown
              value={formData.botArchetype}
              onChange={handleChange}
              name="botArchetype"
            ></PitScoutingDropdown>
          
       
            <Autocheck
              name="canAuto"
              value={formData.canAuto}
              onChange={handleChange}
            >
              Has an auto?
            </Autocheck>
            <Autocheck
              name="hangAuto"
              value={formData.hangAuto}
              onChange={handleChange}
            >
              Does Auto Hang?
            </Autocheck>
            {/* <Autocounter
              value={formData.autoScores}
              onChange={handleChange}
              nameText={firstCount}
              name="autoScores"
            ></Autocounter> */}
            {/* <Autocounter
              value={formData.teleAvg}
              onChange={handleChange}
              nameText={thirdCount}
              name="autoEjects"
            ></Autocounter> */}
            <NumberSlider
              value={formData.teleAvg}
              onChange={handleChange}
              nameText="TeleOp average: "
              name="teleAvg"
            ></NumberSlider>
            <CycleSlider
              value={formData.cycleTime}
              onChange={handleChange}
              nameText="Cycle Time (sec): "
              name="cycleTime"
            ></CycleSlider>
            </div>
            </div>
          
          <div className="sectionBox animated-border">
  
            <CollapsibleDropdown title="Notes" startOpen={true}>
              <p className="animated-text">&emsp;Auto Notes: </p>
              <div className="child notesdiv animated-border-input">
                <textarea
                  placeholder="Anything else about auto?"
                  name="autoNotes"
                  value={formData.autoNotes}
                  onChange={handleChange}
                  className="notesbox animated-text"
                ></textarea>
              </div>
              <p className="animated-text">&emsp;TeleOp Notes: </p>
              <div className="child notesdiv animated-border-input">
                <textarea
                  placeholder="Anything else about TeleOp (strategy, etc.)"
                  name="teleNotes"
                  value={formData.teleNotes}
                  onChange={handleChange}
                  className="notesbox animated-text"
                ></textarea>
              </div>
              <p className="animated-text">&emsp;Any Other Comments: </p>
              <div className="child notesdiv animated-border-input">
                <textarea
                  placeholder="Driver notes?"
                  name="commentsNotes"
                  value={formData.commentsNotes}
                  onChange={handleChange}
                  className="notesbox animated-text"
                ></textarea>
              </div>
            </CollapsibleDropdown>
          </div>
          <ReplayButton
            idButton={"replayButtonId"}
            idDiv={"replayButtonDiv"}
            name="replayed"
            value={formData.replayed}
            onChange={handleChange}
          >
            Is Rescout?
          </ReplayButton>
          <SubmitButton
            idButton={"submitButtonId"}
            idDiv={"submitButtonDiv"}
            idImage={"submitImage"}
            submit={submitAll}
            disabled={isSubmitting}
          >
            Save
          </SubmitButton>
          <div id="bottomspace"></div>
        </form>
        <div id="formScore">
          <TriggerButton
            onTrigger={toggleStopwatch}
            active={isRunning}
          ></TriggerButton>
        </div>
      </span>
    </span>
  );
}

export default Pitform;
