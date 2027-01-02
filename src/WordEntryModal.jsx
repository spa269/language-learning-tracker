import {useState} from 'react';

function WordEntryModal({language, words, onChangeWords, onClose}){
    const [word, setWord] = useState("");
    const [meaning, setMeaning] = useState("");
    const [editingIndex, setEditingIndex] = useState(null);
    const [error, setError] = useState("");

    function saveWord(){
        if(!language){
            setError("Select a language in the study record first.");
            return;
        }
        if(!word.trim() || !meaning.trim()){
            setError("Enter both a word and its meaning.");
            return;
        }
        if(editingIndex === null && words.length >= 5){
            setError("You can add up to five words per study session.");
            return;
        }

        const nextWord = {language, word: word.trim(), meaning: meaning.trim()};
        onChangeWords(editingIndex === null
            ? [...words, nextWord]
            : words.map((item, index) => index === editingIndex ? nextWord : item));
        setWord("");
        setMeaning("");
        setEditingIndex(null);
        setError("");
    }

    function startEditing(index){
        setWord(words[index].word);
        setMeaning(words[index].meaning);
        setEditingIndex(index);
        setError("");
    }

    function deleteWord(index){
        onChangeWords(words.filter((_, itemIndex) => itemIndex !== index));
        if(editingIndex === index){
            setEditingIndex(null);
            setWord("");
            setMeaning("");
        } else if(editingIndex !== null && editingIndex > index){
            setEditingIndex((current) => current - 1);
        }
    }

    function handleKeyDown(event){
        if(event.key === "Enter" && !event.nativeEvent.isComposing){
            event.preventDefault();
            saveWord();
        }
    }

    return (
        <div className="modal-overlay">
            <section className="word-entry-modal" aria-labelledby="word-entry-title">
                <button className="close-button" onClick={onClose} aria-label="Done adding words">×</button>
                <h2 id="word-entry-title">Vocabulary for {language || "this session"}</h2>
                <p>Add up to five words. Press Enter in either field to save.</p>

                <div className="word-entry-fields">
                    <label>Word
                        <input value={word} onChange={(event) => setWord(event.target.value)} onKeyDown={handleKeyDown} />
                    </label>
                    <label>Meaning
                        <input value={meaning} onChange={(event) => setMeaning(event.target.value)} onKeyDown={handleKeyDown} />
                    </label>
                    <button type="button" className="word-save-button" onClick={saveWord} disabled={editingIndex === null && words.length >= 5}>
                        {editingIndex === null ? "Add Word" : "Save Word"}
                    </button>
                    {editingIndex !== null && <button type="button" onClick={() => {setEditingIndex(null); setWord(""); setMeaning("");}}>Cancel edit</button>}
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}
                <div className="word-entry-list">
                    <h3>Added words ({words.length}/5)</h3>
                    {words.length === 0 && <p>No words added yet.</p>}
                    {words.map((item, index) => (
                        <div className="word-row" key={`${item.word}-${index}`}>
                            <span>{item.word}</span>
                            <span>{item.meaning}</span>
                            <button type="button" onClick={() => startEditing(index)}>Edit</button>
                            <button type="button" onClick={() => deleteWord(index)}>Delete</button>
                        </div>
                    ))}
                </div>
                <button type="button" className="save-button" onClick={onClose}>Done</button>
            </section>
        </div>
    );
}

export default WordEntryModal;
