import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import './App.css'
import StudyModal from './StudyModal';
import VocaModal from './VocaModal';
import QuizModal from"./QuizModal";
import {useState,useEffect} from 'react';
import {
  PieChart,
  Pie,
  Tooltip,
  Legend, Cell
} from "recharts";
//내가 원하는 데이터 구조
// [
//   {
//     date: "2026-08-06",
//     records: [
//       {
//         language: "Chinese",
//         time: 30
//       },
//       {
//         language: "French",
//         time: 20
//       }
//     ]
// -> 이게 하나의 studyRecords
//   }
// ]



function App() {
  const [studyRecords, setStudyRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  // const [selectedLanguage, setSelectedLanguage] = useState(null);
  // const [selectedTime, setSelectedTime] = useState(null);
  const [showModal, setShowModal] = useState(false);
  //showModal = t/f, boolean value 
  const [isLoaded, setIsLoaded] = useState(false);
  //to prevent overwriting the local Storeage when its still reading 
  const [showVoca, setShowVoca] = useState(false);
  const LANGUAGE_COLORS = {French: "#C7CEEA",English: "#B5EAD7",Chinese: "#AEEEEE",
  Korean: "#FFB6C1",Japanese: "#FFD8B1"};
  const [showQuiz, setShowQuiz] = useState(false);
  

  //1. bring the data from the local storage
  useEffect(() => {
    const savedRecords = localStorage.getItem("studyRecords");
    console.log("loaded from local storage");
    console.log(savedRecords);

    if(savedRecords){
      setStudyRecords(JSON.parse(savedRecords));
    }
    setIsLoaded(true);
  }, []);
  //[] -> 맨 처음 한번만 실행 

  //2. save everytime when the studyRecords change
  useEffect(()=>{
    if(!isLoaded) return;  //다 읽기 전엔 저장 못하게!

    // console.log("studyRecords changed");
    // console.log(studyRecords);

    localStorage.setItem(
      "studyRecords", JSON.stringify(studyRecords)
    );
  }, [studyRecords, isLoaded]);
  //[studyRecords] -> 매번 바뀔때마다 업데이트 해라!

  // console.log(studyRecords)

  //3. find the study records of the date
  const selectedDay = studyRecords.find(item=>item.date === selectedDate);
  // console.log("Selected Date:", selectedDate);
  // console.log("selected Day:" , selectedDay);

  function handleDateClick(info){


    setSelectedDate(info.dateStr);
    setShowModal(true);

    //console.log("after setShowModal");

    // alert("1");

    // setSelectedDate(info.dateStr);

    // alert("2");

    // setShowModal(true);

    // alert("3");

  }


  function saveRecords(date, newRecord){ //날짜, {language:, time:}
    //prev -> 변경 전의 기존 studyRecords value , 지금은 새로운 studyRecord를 저장하려고 하는것
    //근데 이게 이미 있는 날짜에 덮어써야하는건지, 새로운 날짜에 새로 추가하는건지를 구분해서 보려고 하는것!

    // console.log("SAVE RECORDS RUN");

    // console.log(date);

    // console.log(JSON.stringify(newRecord));

    setStudyRecords(prev=>{
      //같은 date value를 가지고 있는 아이템을 배열 안을 돌면서 찾음 
      const existingDate = prev.find(item=>item.date == date);

      //이 코드에서 내가 처음으로 studyRecords안에 date, records를 넣는거임! 리턴하면서!!
      //{date, records:[{language, time}]}하나가 들어옴!!
      if(existingDate){
        //이미 있는 기록에 새 기록을 추가하면 됨!
        return prev.map(item=> //map으로 배열 전체를 다시 만들어야함!
          item.date == date //같은 날짜를 찾아서 
          ? 
          {//같은 날짜가 있다 -> ...은 복사하는거! 
            ...item, 
            records:[...item.records, //기존걸 복사하고, newRecord추가!
              newRecord
            ]
          }
          :
          item //거짓일때 실행 
        )
      }
      
      return [ //거짓일땐 애가 실행됨 -> 기존의 배열 뒤에 새로운 배열 추가 
        ...prev, //이전거 복사 
        {date:date, 
          records:[newRecord]
        }
      ]
    });

   

    setShowModal(false); //저장 완료했으니까 모달 닫기 
  }

  function closeModal(){
    setShowModal(false);
  }

  function closeVocaModal(){
    setShowVoca(false);
  }

  function closeQuizModal(){
    setShowQuiz(false);
  }



  function calculateTotalStudyTime(){
    let totalTime = 0;
    studyRecords.forEach((day)=>{
      day.records.forEach((record)=>{
        totalTime+= record.time;
      });
    });

    return totalTime;
  }


  function calculateHourMinute(totalTime){
    const hour = Math.floor(totalTime/60);
    const minute = totalTime%60;

    return `${hour}h ${minute}m`;
  }

  function calculateStudyTimeEachLanguage(){
    //make the languageTimes reset everytime the function is called
    //to prevent overlap calculation
      const languageTimes = {
      french : 0,
      english : 0,
      chinese : 0,
      korean : 0,
      japanese :0
    };

    studyRecords.forEach((day)=>{
      day.records.forEach((item)=>{
        if(item.language === "French"){
          languageTimes.french += item.time;
        }

        else if(item.language === "Korean"){
          languageTimes.korean += item.time;
        }

        else if(item.language === "Chinese"){
          languageTimes.chinese += item.time;
        }

        else if(item.language === "Japanese"){
          languageTimes.japanese += item.time;
        }

        else if(item.language === "English"){
          languageTimes.english += item.time;
        }
      });
    });

      console.log(languageTimes);

      return languageTimes;

  }

  function makeDataforChart(languageTimes){
    const data = [];
    data.push({
      name:"French", value:languageTimes.french});

    data.push({
      name:"English", value:languageTimes.english});

    data.push({
      name:"Chinese", value:languageTimes.chinese});
    data.push({
      name:"Korean", value:languageTimes.korean});

    data.push({
      name:"Japanese", value:languageTimes.japanese});

    return data;
  }

  function renderDayCell(info){
    //each day cell will call this function to render!
    //every day inside the calendar will call the renderDayCell(date of the cell)
    //info contains the date information for current cell
    const currentDate = info.date.getFullYear()+"-"+String(info.date.getMonth()+1).padStart(2,"0")+"-"
    + String(info.date.getDate()).padStart(2,"0");
    //현재 달력칸의 날짜의 studyRecords를 찾음 
    const studiedDay = studyRecords.find(item=>item.date === currentDate);  //조건에 맞는 날짜는 하나니까 find가져오면 됨
    //현재 달력칸의 날짜로 공부한 기록의 시간을 계산함 
    let studiedTime;
    console.log("info.date:", info.date);
    console.log("currentDate:", currentDate);
    if(studiedDay)
      studiedTime = studiedDay.records.reduce((total,item)=>total+item.time,0); //공부를 했으면 -> 시간을 계산
    else
      studiedTime = 0; //안 했으면 0!
    //filter -> 원하는 것만 남겨줘  -> studyRecords에서 지금 현재 달력칸에 있는 오늘 날짜의 기록만 가져와라
    //(find는 조건에 맞는 하나만 가져오는데, filter는 해당
    //날짜의 모든 studyRecords를 가져온다!
    //reduce -> 배열에 있는 여러 값을 하나의 값으로 만들어줘 -> 각 {}안에 time을 total에 더함 

    console.log(studiedTime);
    if(studiedTime){
      //if studied
      let emoji; 

      if(studiedTime<60){
        emoji = '🌱 ';
      }
      else if(studiedTime>=60 && studiedTime<180){
        emoji = '🌿';
      }
      else if(studiedTime>=180){
        emoji = '🌸'
      }

      return(
        <>
          <span>{info.dayNumberText}</span>
          <div className = "study-emoji">{emoji}</div> 
        </>
      );
    }
    return info.dayNumberText; //공부 안 한 날 날짜 표기를 위해서!
  }




  const languageTimes = calculateStudyTimeEachLanguage();
  const data = makeDataforChart(languageTimes);

  console.log(data);

  return (
    <div className="app">
      <h1>Language Learning Tracker 🌱</h1>

      <span></span>

      <div className = "total-study-time">
        <h2>Total study time : {calculateHourMinute(calculateTotalStudyTime())}</h2>
      </div>

      <div className = "grow-plant">
        <h2> Grow your Plant!</h2>
        <p> 🌱 : 1 hour or less</p>
        <p> 🌿 : 1 ~ 3 hours </p>
        <p> 🌸 : More than 3 hours </p>
      </div>


      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          dateClick={handleDateClick}
          dayCellContent = {renderDayCell}
        />
      </div>

      <div className = "bottom-section">
        <div className = "stats">
          <h2> Study Statistics 📊 </h2>
            <PieChart width={200} height={200}>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={60}
            >
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={LANGUAGE_COLORS[entry.name]}
                />
              ))}
            </Pie>
            <Tooltip 
            wrapperStyle = {{
              fontFamily :"Gaegu",
              fontSize:"14px"
              }}
              
              contentStyle = {{
                borderRadius: "20px",
                  border: "none",
                  backgroundColor: "#FFF8F0",
                  fontFamily: "Gaegu",
                  fontSize: "16px",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
                }}/>

            <Legend
            wrapperStyle = {{
              fontFamily : "Gaegu",
              fontSize :"16px"
              }} />
          </PieChart>
        </div>

        <div className = "voca-list">
          <h2>Vocabulary List📓</h2>
          <button className ="voca-generate" onClick = {()=>setShowVoca(true)}> make list </button>
        </div>

        <div className = "quiz">
          <h2> Take a Quiz!</h2>
          <button className = "quiz-generate" onClick ={()=>setShowQuiz(true)}>take quiz</button>
        </div>
      </div>

      {showQuiz && (
        <>
        <QuizModal 
          records = {studyRecords}
          onClose = {closeQuizModal}
        />
        </>
      )}

      {showVoca && (
        <>
  
        <VocaModal
          records = {studyRecords}
          onClose = {closeVocaModal}
        />
        </>
      )}

      {showModal && (
        <>
        <StudyModal //call the StudyModal in StudyModal.jsx
          date={selectedDate}
          records = {selectedDay ?.records || []}
          //if selectedDay exitsts -> records
          //if selectedDay not exists -> [] empty list 
          onSave={saveRecords} //부모->자식에게 함수전달할땐 onSave를 자주쓴다!!
          //StudyModal.props.onSave = saveRecords;
          //StudyModal안에 onSave라는 이름으로 함수가 들어감
          onClose = {closeModal}
          //to close the popup after puting the min/language
        />
      </>
      )}

    </div>
  )
}

export default App;