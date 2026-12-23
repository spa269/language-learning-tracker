import {useState} from 'react'

//Fisher-Yates shuffle: returns a new, evenly shuffled array (doesn't touch the original)
function shuffle(array){
    const result = [...array];
    for(let i = result.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

//pick one random item from the array
function pickRandom(array){
    return array[Math.floor(Math.random() * array.length)];
}

function QuizModal({records, onClose}){
    const[quizLanguage, setQuizLanguage]= useState("");
    //문제랑 보기가 다음 문제로 넘어가면 바뀌어야 하니까 useState로 하는게 자연스럽다!
    const [quiz, setQuiz] = useState(null);
    const [choices, setChoices] = useState([]);
    const[remainingVocas, setRemainingVocas] = useState([]);
    const[point, setPoint] = useState(0);
    //number of questions in the current quiz (fixed when the quiz starts)
    const[totalQuestion, setTotalQuestion] = useState(0);
    //true if the user already got the current word wrong -> no point for this word
    const[hasMissed, setHasMissed] = useState(false);


    

    
    const allWords = [];
    records.forEach((day) => {
        day.records.forEach((record) => {
            if(record.words){ //일단 모든 단어들을 다 저장 
                record.words.forEach((item)=>{
                    allWords.push(item);
                });
            }
        });
    });
    //그 다음에 필터로 원하는 언어의 단어만 추림 
    const filteredVocas = allWords.filter(item=>item.language === quizLanguage);
    //clear the current quiz (used when starting over or changing the language)
    function resetQuiz(){
        setQuiz(null);
        setChoices([]);
        setRemainingVocas([]);
        setPoint(0);
        setTotalQuestion(0);
        setHasMissed(false);
    }

    function changeLanguage(language){
        setQuizLanguage(language);
        resetQuiz(); //the old quiz belongs to the old language
    }

    function startQuiz(){
        if(!quizLanguage){
            alert("Please select a language first!");
            return;
        }
        if(filteredVocas.length === 0){
            alert(`You don't have any ${quizLanguage} vocabulary yet!`);
            return;
        }
        resetQuiz(); //start from 0 points every time
        setTotalQuestion(filteredVocas.length);
        setRemainingVocas(filteredVocas);
        makeQuiz(filteredVocas);
    }


    function makeQuiz(vocas){
       //select the quizWord from the reamining vocas
        const quizWord = pickRandom(vocas);

        //get the wrong options from the filteredVocas(all vocas)
        //Set removes duplicate meanings, and the correct meaning is excluded
        //so the same answer can't show up twice
        const otherMeanings = [...new Set(
            filteredVocas
                .filter(item=>item !== quizWord)
                .map(item=>item.meaning)
        )].filter(meaning=>meaning !== quizWord.meaning);
        const wrongMeanings = shuffle(otherMeanings).slice(0,3);

        //shuffle again so the correct answer isn't always the first button
        const quizMeanings = shuffle([quizWord.meaning, ...wrongMeanings]);
        setChoices(quizMeanings);
        setQuiz(quizWord);
        setHasMissed(false); //new word -> new chance to get the point
    }



    function checkAnswer(choice){
        if(choice === quiz.meaning){
            //only give a point if the user got it right on the first try
            const newPoint = hasMissed ? point : point + 1;
            setPoint(newPoint);
            alert(hasMissed ? "Correct! (no point this time) 🙂" : "Correct! 🎉");

            //remove current word from the remaining vocas
            const newRemainingVocas = remainingVocas.filter(item=>item !== quiz);

            setRemainingVocas(newRemainingVocas);

            if(newRemainingVocas.length>0)
                makeQuiz(newRemainingVocas); //아직 setRemainingVocas가 실행되기 전임
            else{
                alert(`You finished all the vocabulary!🎉\nScore : ${newPoint}/${totalQuestion}`);
                onClose(); //close the modal after finishing the quiz
            }
        }
        else{
            setHasMissed(true);
            alert("Try Again! 😢 (no point for this word)");
        }
    }

    
        
    return(
        <div className = "quiz-modal-overlay">
            <>  <div className = "quiz-modal">
                <button className = "quiz-close" onClick={()=>onClose()}> X </button>
                    <h2>Select a Language!</h2>
                    <div className = "quiz-language">
                        <label>
                            <input
                                type="radio"
                                name="language"
                                value = "Korean"
                                onChange={(e)=>changeLanguage(e.target.value)}
                            />
                            Korean
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="English"
                                onChange = {(e)=>changeLanguage(e.target.value)}
                            />
                            English
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="Chinese"
                                onChange = {(e)=>changeLanguage(e.target.value)}
                            />
                            Chinese
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="language"
                                value="Japanese"
                                onChange = {(e)=>changeLanguage(e.target.value)}
                            />
                            Japanese
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="French"
                                onChange = {(e)=>changeLanguage(e.target.value)}
                            />
                            French
                        </label>
                    </div>

                    <button className="start-quiz" onClick = {startQuiz}>
                        Start Quiz
                    </button>

                    <div className = "quiz">
    
                        <h2>{quiz?.word}</h2>
                            {choices.map((choice)=>(
                                <button className="quiz-choice" key = {choice}
                                onClick={()=>checkAnswer(choice)}>
                                    {choice}
                                </button>
                            ))}
                        <div className = "quiz-point">
                            <h3>Score : {point}/{totalQuestion}</h3>
                        </div>

                        
                    </div>
                </div>
            </>
        </div>
    );
}

export default QuizModal;
