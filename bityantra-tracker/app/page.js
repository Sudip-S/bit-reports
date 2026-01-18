// app/page.js
"use client";
import { useState } from "react";
import { departments } from "../data/departments";

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    role: "",
    difficulties: "",
    nextDayPlan: ""
  });
  
  // Added 'status' to the initial task state
  const [tasks, setTasks] = useState([{ activity: "", start: "", end: "", status: "Ongoing" }]);
  const [loading, setLoading] = useState(false);

  const calculateTotalHours = () => {
    let totalMinutes = 0;
    tasks.forEach((task) => {
      if (task.start && task.end) {
        const start = new Date(`1970-01-01T${task.start}:00`);
        const end = new Date(`1970-01-01T${task.end}:00`);
        let diff = (end - start) / 1000 / 60; 
        if (diff < 0) diff += 24 * 60; 
        totalMinutes += diff;
      }
    });
    return (totalMinutes / 60).toFixed(2);
  };

  const handleTaskChange = (index, field, value) => {
    const newTasks = [...tasks];
    newTasks[index][field] = value;
    setTasks(newTasks);
  };

  const addTask = () => {
    setTasks([...tasks, { activity: "", start: "", end: "", status: "Ongoing" }]);
  };

  const removeTask = (index) => {
    const newTasks = tasks.filter((_, i) => i !== index);
    setTasks(newTasks);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const totalHours = calculateTotalHours();
    
    const payload = {
      ...formData,
      tasks,
      totalHours
    };

    try {
      const res = await fetch("/api/submit-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (res.ok) {
        alert("Report Submitted Successfully!");
        // Reset specific fields
        setTasks([{ activity: "", start: "", end: "", status: "Ongoing" }]); 
        setFormData(prev => ({ ...prev, difficulties: "", nextDayPlan: "" }));
      } else {
        alert("Error submitting report.");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-3xl">
        <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">BitYantra Daily Reporting</h1>

        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block font-medium mb-1 text-sm">Employee Name</label>
            <input
              required
              type="text"
              className="w-full border p-2 rounded"
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block font-medium mb-1 text-sm">Department</label>
            <select
              required
              className="w-full border p-2 rounded"
              onChange={(e) => setFormData({ ...formData, department: e.target.value, role: "" })}
            >
              <option value="">Select...</option>
              {Object.keys(departments).map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1 text-sm">Role</label>
            <select
              required
              className="w-full border p-2 rounded"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              disabled={!formData.department}
            >
              <option value="">Select...</option>
              {formData.department && departments[formData.department].map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
        </div>

        <hr className="my-6" />

        {/* Tasks Section */}
        <h2 className="text-xl font-semibold mb-2">Today's Activities</h2>
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-2 items-start md:items-center bg-gray-50 p-2 rounded border">
              <input
                type="text"
                placeholder="Activity Description"
                className="flex-grow border p-2 rounded w-full md:w-auto"
                value={task.activity}
                required
                onChange={(e) => handleTaskChange(index, "activity", e.target.value)}
              />
              <div className="flex gap-2">
                <input
                  type="time"
                  className="border p-2 rounded"
                  required
                  value={task.start}
                  onChange={(e) => handleTaskChange(index, "start", e.target.value)}
                />
                <input
                  type="time"
                  className="border p-2 rounded"
                  required
                  value={task.end}
                  onChange={(e) => handleTaskChange(index, "end", e.target.value)}
                />
              </div>
              
              {/* Status Dropdown */}
              <select 
                className={`border p-2 rounded ${task.status === 'Completed' ? 'text-green-600' : 'text-orange-500'}`}
                value={task.status}
                onChange={(e) => handleTaskChange(index, "status", e.target.value)}
              >
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>

              {tasks.length > 1 && (
                <button type="button" onClick={() => removeTask(index)} className="text-red-500 font-bold px-2">×</button>
              )}
            </div>
          ))}
        </div>
        
        <button type="button" onClick={addTask} className="text-blue-500 text-sm hover:underline mt-2 mb-4">
          + Add another task
        </button>

        <div className="bg-blue-50 p-3 rounded mb-6 text-right font-bold text-blue-800">
          Total Working Hours: {calculateTotalHours()} hrs
        </div>

        <hr className="my-6" />

        {/* New Closing Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block font-semibold mb-2">Difficulties Faced Today</label>
            <textarea
              className="w-full border p-2 rounded h-24"
              placeholder="Any blockers or issues?"
              value={formData.difficulties}
              onChange={(e) => setFormData({...formData, difficulties: e.target.value})}
            ></textarea>
          </div>
          <div>
            <label className="block font-semibold mb-2">Plan for Tomorrow</label>
            <textarea
              className="w-full border p-2 rounded h-24"
              placeholder="What will you work on next?"
              required
              value={formData.nextDayPlan}
              onChange={(e) => setFormData({...formData, nextDayPlan: e.target.value})}
            ></textarea>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 transition"
        >
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
}