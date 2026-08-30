import {useState, useEffect} from 'react'
function QuizModal({records, onClose}){
    const[quizLanguage, setQuizLanguage]= useState("");
    //문제랑 보기가 다음 문제로 넘어가면 바뀌어야 하니까 useState로 하는게 자연스럽다!
    const [quiz, setQuiz] = useState(null);
    const [choices, setChoices] = useState([]);
    const[selectedAnswer, setSelectedAnswer] = useState("");
    const[remainingVocas, setRemainingVocas] = useState([]);
    const[point, setPoint] = useState(0);


    

    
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

    function startQuiz(){
        if(filteredVocas.length === 0){
            alert(`You don't have any ${quizLanguage} vocabulary yet!`);
            return;
        }
        setRemainingVocas(filteredVocas);
        makeQuiz(filteredVocas);
    }

    
    function makeQuiz(vocas){
       //select the quizWord from the reamining vocas
        const quizWord = vocas[Math.floor(Math.random()*vocas.length)];

        //get the options from the filteredVocas(all vocas)
        const otherMeanings = filteredVocas.filter(item=>item!=quizWord).map(item=>item.meaning);
        const wrongMeanings = otherMeanings.sort(()=>Math.random()-0.5).slice(0,3);


        const quizMeanings = [quizWord.meaning, ...wrongMeanings];
        setChoices(quizMeanings);
        setQuiz(quizWord);
    }



    function checkAnswer(choice){
        if(choice === quiz.meaning){
            alert("Correct! 🎉");
            setPoint(prevPoint=>prevPoint+1);
            //remove current word from the filteredWords

            const newRemainingVocas = remainingVocas.filter(item=>item!=quiz);

            setRemainingVocas(newRemainingVocas);

            if(newRemainingVocas.length>0)
                makeQuiz(newRemainingVocas); //아직 setRemainingVocas가 실행되기 전임
            else{
                alert("You finished all the vocabulary!🎉");
                onClose(); //close the modal after finishing the quiz 
            } 
        }
        else{
            alert("Try Again! 😢");
        }
    }

    
        
    return(
        <div className = "quiz-modal-overlay">
            <>  <div className = "quiz-modal">
                    <div className = "quiz-language">
                        <label>
                            <input
                                type="radio"
                                name="language"
                                value = "Korean"
                                onChange={(e)=>setQuizLanguage(e.target.value)}
                            />
                            Korean
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="English"
                                onChange = {(e)=>setQuizLanguage(e.target.value)}
                            />
                            English
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="Chinese"
                                onChange = {(e)=>setQuizLanguage(e.target.value)}
                            />
                            Chinese
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="language"
                                value="Japanese"
                                onChange = {(e)=>setQuizLanguage(e.target.value)}
                            />
                            Japanese
                        </label>

                        <label>
                            <input
                                type = "radio"
                                name="language"
                                value="French"
                                onChange = {(e)=>setQuizLanguage(e.target.value)}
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
                            <h3>Score : {point}</h3>
                        </div>
                        
                    </div>
                </div>
            </>
        </div>
    );
}

export default QuizModal;
