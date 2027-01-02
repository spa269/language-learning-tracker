import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import './App.css'
import StudyModal from './StudyModal';
import VocaModal from './VocaModal';
import QuizModal from"./QuizModal";
import AuthForm from './AuthForm';
import { supabase } from './supabaseClient';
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

//Date object -> "YYYY-MM-DD" in the user's own time zone
//(don't use toISOString(): it converts to UTC first, so in Korea it gives the day before)
function formatDate(date){
  const year = date.getFullYear();
  const month = String(date.getMonth()+1).padStart(2,"0");
  const day = String(date.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
}

//DB rows (one row per study session) -> the date-grouped shape above
//(start: existing grouped records to add the rows to)
function groupByDate(rows, start = []){
  let result = start;
  rows.forEach((row)=>{
    result = addRecordToState(result, row.date, {
      id: row.id,
      language: row.language,
      time: row.minutes,
      words: row.words
    });
  });
  return result;
}

//add one record to the date-grouped list (returns a new array)
function addRecordToState(prev, date, newRecord){
  //prev -> 변경 전의 기존 studyRecords value , 지금은 새로운 studyRecord를 저장하려고 하는것
  //근데 이게 이미 있는 날짜에 덮어써야하는건지, 새로운 날짜에 새로 추가하는건지를 구분해서 보려고 하는것!

  //같은 date value를 가지고 있는 아이템을 배열 안을 돌면서 찾음
  const existingDate = prev.find(item=>item.date === date);

  if(existingDate){
    //이미 있는 기록에 새 기록을 추가하면 됨!
    return prev.map(item=> //map으로 배열 전체를 다시 만들어야함!
      item.date === date //같은 날짜를 찾아서
      ? {...item, records:[...item.records, newRecord]} //기존걸 복사하고, newRecord추가!
      : item
    );
  }

  //없는 날짜 -> 기존의 배열 뒤에 새로운 날짜 추가
  return [...prev, {date:date, records:[newRecord]}];
}

//records saved in this browser before login existed (for the one-time import)
function readLocalRecords(){
  try{
    const saved = localStorage.getItem("studyRecords");
    return saved ? JSON.parse(saved) : [];
  }
  catch{
    return []; //broken or blocked storage -> just ignore it
  }
}

function readLocalQuizResults(userId){
  if(!userId) return [];
  try {
    return JSON.parse(localStorage.getItem(`quizResults:${userId}`) || "[]");
  } catch {
    return [];
  }
}



function App() {
  const [session, setSession] = useState(null); //logged-in user info (null = logged out)
  const [authChecked, setAuthChecked] = useState(false); //finished checking login status?
  const [loadedFor, setLoadedFor] = useState(null); //which user's records are loaded
  const [saveStatus, setSaveStatus] = useState("idle");
  const [appError, setAppError] = useState("");
  const [localRecords, setLocalRecords] = useState(readLocalRecords);
  const [studyRecords, setStudyRecords] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  // const [selectedLanguage, setSelectedLanguage] = useState(null);
  // const [selectedTime, setSelectedTime] = useState(null);
  const [showModal, setShowModal] = useState(false);
  //showModal = t/f, boolean value 
  const [showVoca, setShowVoca] = useState(false);
  const LANGUAGE_COLORS = {French: "#C7CEEA",English: "#B5EAD7",Chinese: "#AEEEEE",
  Korean: "#FFB6C1",Japanese: "#FFD8B1"};
  const [showQuiz, setShowQuiz] = useState(false);
  //set currentMonth as the currentCalendarState
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  //"2026-08" -> compare as text so time zones can't shift the month
  //(new Date("2026-08-01") is read as UTC midnight -> in the US it becomes July 31!)
  const currentMonthKey = formatDate(currentCalendarDate).slice(0, 7);
  const monthlyRecords = studyRecords.filter((item)=>item.date.startsWith(currentMonthKey));

  //1. check if the user is logged in, and listen for login / logout
  useEffect(() => {
    let ignore = false;
    supabase.auth.getSession().then(({data, error}) => {
      if(ignore) return;
      if(error) setAppError(`Couldn't check your login status: ${error.message}`);
      setSession(data?.session ?? null);
      setAuthChecked(true);
    }).catch((error) => {
      if(ignore) return;
      setAppError(`Couldn't check your login status: ${error.message}`);
      setAuthChecked(true);
    });

    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      ignore = true;
      subscription.unsubscribe();
    };
  }, []);
  //[] -> 맨 처음 한번만 실행

  //2. bring this user's records from the database whenever the user changes
  const userId = session?.user.id;
  useEffect(() => {
    if(!userId) return;
    let ignore = false; //ignore the result if the user changed while loading

    supabase
      .from("study_records")
      .select("id, date, language, minutes, words")
      .order("date")
      .order("created_at")
      .then(({data, error}) => {
        if(ignore) return;
        if(error){
          setAppError(`Couldn't load your records: ${error.message}`);
          return;
        }
        setAppError("");
        setStudyRecords(groupByDate(data));
        setLoadedFor(userId);
      }).catch((error) => {
        if(!ignore) setAppError(`Couldn't load your records: ${error.message}`);
      });

    return () => { ignore = true; };
  }, [userId]);

  useEffect(() => {
    if(!userId) return;
    let ignore = false;

    supabase
      .from("quiz_results")
      .select("id, date, language, score, total, created_at")
      .order("date")
      .order("created_at")
      .then(({data, error}) => {
        if(ignore) return;
        if(error){
          setQuizResults(readLocalQuizResults(userId));
          return;
        }
        const localResults = readLocalQuizResults(userId);
        const remoteIds = new Set(data.map((result) => result.id));
        setQuizResults([...data, ...localResults.filter((result) => !remoteIds.has(result.id))]);
      }).catch(() => {
        if(!ignore) setQuizResults(readLocalQuizResults(userId));
      });

    return () => { ignore = true; };
  }, [userId]);

  const isLoadingRecords = userId && loadedFor !== userId;



  //3. find the study records of the date
  const selectedDay = studyRecords.find(item=>item.date === selectedDate);


  function handleDateClick(info){


    setSelectedDate(info.dateStr);
    setShowModal(true);

  }


  async function saveRecords(date, newRecord){ //날짜, {language:, time:, words:}
    if(saveStatus === "saving") return;
    setSaveStatus("saving");
    setAppError("");
    try {
      const {data, error} = await supabase
        .from("study_records")
        .insert({
          date: date,
          language: newRecord.language,
          minutes: newRecord.time,
          words: newRecord.words
        })
        .select("id")
        .single();

      if(error) throw error;

      setStudyRecords(prev=>addRecordToState(prev, date, {...newRecord, id:data.id}));
      setShowModal(false);
      return true;
    } catch(error) {
      setAppError(`Couldn't save your record: ${error.message}`);
      return false;
    } finally {
      setSaveStatus("idle");
    }
  }

  async function updateStudyRecord(recordId, updatedRecord){
    if(saveStatus === "saving") return;
    setSaveStatus("saving");
    setAppError("");
    try {
      const {error} = await supabase
        .from("study_records")
        .update({
          language: updatedRecord.language,
          minutes: updatedRecord.time,
          words: updatedRecord.words,
        })
        .eq("id", recordId);
      if(error) throw error;

      setStudyRecords((current) => current.map((day) => ({
        ...day,
        records: day.records.map((record) => record.id === recordId
          ? {...record, ...updatedRecord}
          : record),
      })));
      setShowModal(false);
    } catch(error) {
      setAppError(`Couldn't update your record: ${error.message}`);
    } finally {
      setSaveStatus("idle");
    }
  }

  async function deleteStudyRecord(recordId){
    if(saveStatus === "saving") return;
    setSaveStatus("saving");
    setAppError("");
    try {
      const {error} = await supabase.from("study_records").delete().eq("id", recordId);
      if(error) throw error;

      setStudyRecords((current) => current
        .map((day) => ({...day, records: day.records.filter((record) => record.id !== recordId)}))
        .filter((day) => day.records.length > 0));
      setShowModal(false);
    } catch(error) {
      setAppError(`Couldn't delete your record: ${error.message}`);
    } finally {
      setSaveStatus("idle");
    }
  }

  async function saveQuizResult(result){
    const localResult = {
      ...result,
      date: result.date || formatDate(new Date()),
      id: `local-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
    };
    const localResults = [...readLocalQuizResults(userId), localResult];
    try {
      localStorage.setItem(`quizResults:${userId}`, JSON.stringify(localResults));
    } catch {
      // Keep the result visible for this session even if browser storage is unavailable.
    }
    setQuizResults((current) => [...current, localResult]);
    try {
      const {data, error} = await supabase
        .from("quiz_results")
        .insert({date: localResult.date, language: result.language, score: result.score, total: result.total})
        .select("id, date, language, score, total, created_at")
        .single();

      if(error) throw error;
      const updatedLocalResults = localResults.filter((item) => item.id !== localResult.id);
      try {
        localStorage.setItem(`quizResults:${userId}`, JSON.stringify(updatedLocalResults));
      } catch {
        // Remote copy is saved; the duplicate local copy is ignored by id on next load.
      }
      setQuizResults((current) => current.map((item) => item.id === localResult.id ? data : item));
    } catch {
      // The score remains visible and saved in this browser until Supabase is available.
    }
  }

  async function updateVocabularyWord(recordId, wordIndex, updates){
    const record = studyRecords.flatMap((day) => day.records).find((item) => item.id === recordId);
    if(!record) throw new Error("This study record could not be found.");
    const words = [...(record.words || [])];
    if(!words[wordIndex]) throw new Error("This word could not be found.");
    words[wordIndex] = {...words[wordIndex], ...updates};

    const {error} = await supabase.from("study_records").update({words}).eq("id", recordId);
    if(error) throw error;
    setStudyRecords((current) => current.map((day) => ({
      ...day,
      records: day.records.map((item) => item.id === recordId ? {...item, words} : item),
    })));
  }

  async function deleteVocabularyWord(recordId, wordIndex){
    const record = studyRecords.flatMap((day) => day.records).find((item) => item.id === recordId);
    if(!record) throw new Error("This study record could not be found.");
    const words = (record.words || []).filter((_, index) => index !== wordIndex);
    const {error} = await supabase.from("study_records").update({words}).eq("id", recordId);
    if(error) throw error;
    setStudyRecords((current) => current.map((day) => ({
      ...day,
      records: day.records.map((item) => item.id === recordId ? {...item, words} : item),
    })));
  }

  //move the old browser(localStorage) records into the logged-in account (one time)
  async function importLocalRecords(){
    const rows = localRecords.flatMap((day)=>
      day.records
        .filter((record)=>record.language) //skip broken records without a language
        .map((record)=>({
          date: day.date,
          language: record.language,
          minutes: Math.max(0, Number(record.time) || 0),
          words: record.words || []
        }))
    );

    if(rows.length > 0){
      const {data, error} = await supabase
        .from("study_records")
        .insert(rows)
        .select("id, date, language, minutes, words");

      if(error){
        alert("Couldn't import your records 😢\n" + error.message);
        return;
      }
      setStudyRecords(prev=>groupByDate(data, prev));
    }

    try{ localStorage.removeItem("studyRecords"); } catch { /* ignore */ }
    setLocalRecords([]);
  }

  async function handleLogout(){
    setAppError("");
    try {
      const {error} = await supabase.auth.signOut();
      if(error) throw error;
      setStudyRecords([]);
      setQuizResults([]);
      setLoadedFor(null);
    } catch(error) {
      setAppError(`Couldn't log out: ${error.message}`);
    }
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
    monthlyRecords.forEach((day)=>{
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

    monthlyRecords.forEach((day)=>{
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
    const currentDate = formatDate(info.date);
    //현재 달력칸의 날짜의 studyRecords를 찾음 
    const studiedDay = studyRecords.find(item=>item.date === currentDate);  //조건에 맞는 날짜는 하나니까 find가져오면 됨
    const dayQuizResults = quizResults.filter((result) => result.date === currentDate);
    //현재 달력칸의 날짜로 공부한 기록의 시간을 계산함 
    let studiedTime;
 
    if(studiedDay)
      studiedTime = studiedDay.records.reduce((total,item)=>total+item.time,0); //공부를 했으면 -> 시간을 계산
    else
      studiedTime = 0; //안 했으면 0!
    //filter -> 원하는 것만 남겨줘  -> studyRecords에서 지금 현재 달력칸에 있는 오늘 날짜의 기록만 가져와라
    //(find는 조건에 맞는 하나만 가져오는데, filter는 해당
    //날짜의 모든 studyRecords를 가져온다!
    //reduce -> 배열에 있는 여러 값을 하나의 값으로 만들어줘 -> 각 {}안에 time을 total에 더함 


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
        <div className="calendar-day-content">
          <span>{info.dayNumberText}</span>
          <div className="study-emoji">{emoji}</div>
          {dayQuizResults.map((result) => (
            <div className="quiz-day-score" key={result.id} title={`${result.language} quiz`}>
              📝 {result.score}/{result.total}
            </div>
          ))}
        </div>
      );
    }
    return(
      <div className="calendar-day-content">
        <span>{info.dayNumberText}</span>
        {dayQuizResults.map((result) => (
          <div className="quiz-day-score" key={result.id} title={`${result.language} quiz`}>
            📝 {result.score}/{result.total}
          </div>
        ))}
      </div>
    );
  }




  const languageTimes = calculateStudyTimeEachLanguage();
  const data = makeDataforChart(languageTimes);



  //not sure yet if logged in -> wait a moment
  if(!authChecked){
    return <div className="app"><p className="loading">Loading... 🌱</p></div>;
  }

  //logged out -> show the login screen instead of the tracker
  if(!session){
    return <AuthForm />;
  }

  return (
    <div className="app">
      <div className="user-bar">
        <span>{session.user.email}</span>
        <button className="logout-button" onClick={handleLogout}>Log out</button>
      </div>

      <h1>LinguaBloom 🌸🌱</h1>

      {appError && <p className="app-error" role="alert">{appError}</p>}

      {localRecords.length > 0 && (
        <div className="import-banner">
          <p>We found study records saved in this browser from before. Move them to your account?</p>
          <button onClick={importLocalRecords}>Import records</button>
        </div>
      )}

      {isLoadingRecords && <p className="loading">Loading your records... 🌱</p>}

      <div className="dashboard-layout">
        <aside className="dashboard-stats">
          <div className="stats">
          <h2> Study Statistics 📊 </h2>
          <div className="stats-chart">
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
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="total-study-time">
            <h2>Total study time: {calculateHourMinute(calculateTotalStudyTime())}</h2>
          </div>
          <div className="grow-plant">
            <h2>Grow your Flower!</h2>
            <p>🌱 : 1 hour or less</p>
            <p>🌿 : 1 ~ 3 hours</p>
            <p>🌸 : More than 3 hours</p>
          </div>
          <div className="calendar-container">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              dateClick={handleDateClick}
              dayCellContent={renderDayCell}
              datesSet={(dateInfo) => setCurrentCalendarDate(dateInfo.view.currentStart)}
            />
          </div>
        </main>

        <aside className="dashboard-actions">
          <div className="voca-list">
            <h2>Vocabulary List📓</h2>
            <button className="voca-generate" onClick={() => setShowVoca(true)}>make list</button>
          </div>
          <div className="quiz">
            <h2>Take a Quiz!</h2>
            <button className="quiz-generate" onClick={() => setShowQuiz(true)}>take quiz</button>
          </div>
        </aside>
      </div>

      {showQuiz && (
        <>
        <QuizModal 
          records = {studyRecords}
          onClose = {closeQuizModal}
          onComplete={(result) => saveQuizResult({...result, date: formatDate(new Date())})}
        />
        </>
      )}

      {showVoca && (
        <>
  
        <VocaModal
          records = {studyRecords}
          onClose = {closeVocaModal}
          onUpdateWord={updateVocabularyWord}
          onDeleteWord={deleteVocabularyWord}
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
          onUpdateRecord={updateStudyRecord}
          onDeleteRecord={deleteStudyRecord}
          isSaving={saveStatus === "saving"}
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
