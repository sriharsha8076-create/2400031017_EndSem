// App.jsx
import React, { useState } from "react";

export default function App() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const events = [
    {
      id: 1,
      title: "Tech Conference 2025",
      date: "March 12, 2025",
      description: "A conference bringing together tech leaders and innovators."
    },
    {
      id: 2,
      title: "Music Festival",
      date: "April 3, 2025",
      description: "A celebration of local and international music artists."
    },
    {
      id: 3,
      title: "Startup Expo",
      date: "May 20, 2025",
      description: "Showcasing new startups and entrepreneurs from around the world."
    }
  ];

  const openModal = (event) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 font-sans bg-gray-100 min-h-screen">

      {/* Box around all events */}
      <div className="bg-white p-6 rounded shadow-lg">
        <h2 className="text-3xl font-bold mb-6">Upcoming Events</h2>

        {/* Event Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => (
            <div
              key={event.id}
              className="p-4 border rounded shadow cursor-pointer hover:bg-gray-50 transition"
              onClick={() => openModal(event)}
            >
              <h3 className="text-xl font-semibold">{event.title}</h3>
              <p className="text-gray-600">{event.date}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-start justify-start">
          <div className="bg-white p-6 rounded-md shadow-xl w-96 m-6">
            <h2 className="text-xl font-bold mb-2">{selectedEvent.title}</h2>
            <p className="text-gray-600 mb-3">{selectedEvent.date}</p>
            <p className="mb-4">{selectedEvent.description}</p>

            <button
              onClick={closeModal}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
