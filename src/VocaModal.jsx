import {useState} from 'react'

function VocaModal({records,onClose}){
    console.log("records:", records);
    console.log("is array:", Array.isArray(records));
    // arrange them based on the language 
    let korean = [];
    let chinese = [];
    let english = [];
    let japanese = [];
    let french = [];

    //classify the words based on their language
    records.forEach((day) => {
        day.records.forEach((record) => {

            if (record.words) {
                record.words.forEach((item) => {

                    if (item.language === "English") {
                        english.push(item);
                    }

                    if (item.language === "French") {
                        french.push(item);
                    }

                    if (item.language === "Japanese") {
                        japanese.push(item);
                    }

                    if (item.language === "Korean") {
                        korean.push(item);
                    }

                    if (item.language === "Chinese") {
                        chinese.push(item);
                    }

                });
            }

        });
    });
    //display the filted words on the modal
    return(
        <div className = "voca-modal-overlay">
            <div className="voca-modal">
                <button className = "close-voca-modal-button" onClick ={onClose}>
                    X
                </button>

                <h1>My Vocabulary📚</h1>

                {korean.length !== 0 && (
                    <>
                        <h2>🇰🇷 Korean</h2>

                        {korean.map((item) => (
                            <div className="word-print">
                                <p>word: {item.word}</p>
                                <p>meaning: {item.meaning}</p>
                            </div>
                        ))}
                    </>
                )}

                {chinese.length !== 0 && (
                    <>
                        <h2>🇨🇳 Chinese</h2>

                        {chinese.map((item) => (
                            <div className="word-print">
                                <p>word: {item.word}</p>
                                <p>meaning: {item.meaning}</p>
                            </div>
                        ))}
                    </>
                )}  

                {french.length !== 0 && (
                    <>
                        <h2>🇫🇷French</h2>

                        {french.map((item) => (
                            <div className="word-print">
                                <p>word: {item.word}</p>
                                <p>meaning: {item.meaning}</p>
                            </div>
                        ))}
                    </>
                )} 

                {english.length !== 0 && (
                    <>
                        <h2>🇫🇷English</h2>

                        {english.map((item) => (
                            <div className="word-print">
                                <p>word: {item.word}</p>
                                <p>meaning: {item.meaning}</p>
                            </div>
                        ))}
                    </>
                )} 

                {japanese.length !== 0 && (
                    <>
                        <h2>Japanese</h2>

                        {japanese.map((item) => (
                            <div className="word-print">
                                <p>word: {item.word}</p>
                                <p>meaning: {item.meaning}</p>
                            </div>
                        ))}
                    </>
                )} 



            </div>
        </div>
    );
}

export default VocaModal;
    

