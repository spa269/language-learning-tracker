import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import './App.css'
import {useState} from 'react';


function App() {
  const [studyRecords, setStudyRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [showModal, setShowModal] = useState(false);

  function handleDateClick(info){
    console.log("clicked", info.dateStr);
    setSelectedDate(info.dateStr);
    setShowModal(true);
  }

  return (
    <div className = "app">
      <h1>Language Learning Tracker 🌱</h1>
      <div className = "calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin,interactionPlugin]}
          initialView="dayGridMonth"
          dateClick = {handleDateClick} //사용자가 날짜를 클릭하면 이 함수를 실행해라!
      />
      </div>
      {showModal && (<div>Modal!!</div>
      )}
    </div>
  )

  
}

export default App