import {useState} from 'react';

const LANGUAGES = [
    {name: "Korean", flag: "🇰🇷"},
    {name: "Chinese", flag: "🇨🇳"},
    {name: "French", flag: "🇫🇷"},
    {name: "English", flag: "🇺🇸"},
    {name: "Japanese", flag: "🇯🇵"},
];

function VocaModal({records, onClose, onUpdateWord, onDeleteWord}){
    const [selectedLanguage, setSelectedLanguage] = useState("");
    const [editing, setEditing] = useState(null);
    const [word, setWord] = useState("");
    const [meaning, setMeaning] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const allItems = records.flatMap((day) => day.records.flatMap((record) =>
        (record.words || []).map((item, wordIndex) => ({record, item, wordIndex}))
    ));
    const selectedLanguageInfo = LANGUAGES.find(({name}) => name === selectedLanguage);
    const languageItems = allItems.filter(({item}) => item.language === selectedLanguage);

    async function generateJpg(){
        if(!selectedLanguageInfo || languageItems.length === 0) return;

        await document.fonts.load('700 56px "Gaegu"');
        await document.fonts.load('400 34px "Gaegu"');
        await document.fonts.ready;

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if(!context){
            setError("Couldn't create the vocabulary image in this browser.");
            return;
        }

        const width = 1200;
        const padding = 72;
        const cardWidth = width - padding * 2;
        const cardGap = 18;
        const cardPadding = 28;
        const textWidth = cardWidth - cardPadding * 2;
        const linesFor = (text, font) => {
            context.font = font;
            const lines = [];
            let line = "";
            for(const character of [...String(text)]){
                if(!line && /\s/.test(character)) continue;
                const candidate = `${line}${character}`;
                if(line && context.measureText(candidate).width > textWidth){
                    lines.push(line.trimEnd());
                    line = character.trimStart();
                } else {
                    line = candidate;
                }
            }
            if(line) lines.push(line);
            return lines.length ? lines : [""];
        };
        const cards = languageItems.map(({item}) => {
            const wordLines = linesFor(item.word, '700 34px "Gaegu", cursive');
            const meaningLines = linesFor(item.meaning, '400 30px "Gaegu", cursive');
            return {wordLines, meaningLines, height: cardPadding * 2 + wordLines.length * 44 + 14 + meaningLines.length * 38};
        });
        const headerHeight = 220;
        canvas.width = width;
        canvas.height = padding + headerHeight + cards.reduce((total, card) => total + card.height + cardGap, 0) + padding;

        context.fillStyle = "#fff8f0";
        context.fillRect(0, 0, width, canvas.height);
        context.fillStyle = "#ffb6c9";
        context.fillRect(0, 0, width, 18);
        context.fillStyle = "#7b5e57";
        context.font = '700 56px "Gaegu", cursive';
        context.fillText(`${selectedLanguageInfo.flag} ${selectedLanguage} Vocabulary`, padding, padding + 58);
        context.fillStyle = "#a68b83";
        context.font = '400 30px "Gaegu", cursive';
        context.fillText(`${languageItems.length} words  ·  LinguaBloom`, padding, padding + 108);
        context.fillStyle = "#e7cbd2";
        context.fillRect(padding, padding + 145, cardWidth, 2);

        let y = padding + headerHeight;
        cards.forEach((card, index) => {
            context.fillStyle = "#ffffff";
            context.beginPath();
            context.roundRect(padding, y, cardWidth, card.height, 22);
            context.fill();
            context.fillStyle = "#ffb6c9";
            context.beginPath();
            context.arc(padding + 34, y + 34, 18, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#6b4f4f";
            context.font = '700 24px "Gaegu", cursive';
            context.textAlign = "center";
            context.fillText(String(index + 1), padding + 34, y + 41);
            context.textAlign = "left";

            let textY = y + cardPadding + 12;
            context.fillStyle = "#493d48";
            context.font = '700 34px "Gaegu", cursive';
            card.wordLines.forEach((line) => {
                context.fillText(line, padding + cardPadding + 52, textY);
                textY += 44;
            });
            textY += 10;
            context.fillStyle = "#7b5e57";
            context.font = '400 30px "Gaegu", cursive';
            card.meaningLines.forEach((line) => {
                context.fillText(line, padding + cardPadding + 52, textY);
                textY += 38;
            });
            y += card.height + cardGap;
        });

        canvas.toBlob((blob) => {
            if(!blob){
                setError("Couldn't export the vocabulary image.");
                return;
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `linguabloom-${selectedLanguage.toLowerCase()}-vocabulary.jpg`;
            link.click();
            URL.revokeObjectURL(url);
        }, "image/jpeg", 0.94);
    }

    function beginEdit(recordId, wordIndex, item){
        setEditing({recordId, wordIndex});
        setWord(item.word);
        setMeaning(item.meaning);
        setError("");
    }

    async function saveEdit(){
        if(!word.trim() || !meaning.trim()){
            setError("Enter both a word and its meaning.");
            return;
        }
        setSaving(true);
        setError("");
        try {
            await onUpdateWord(editing.recordId, editing.wordIndex, {word: word.trim(), meaning: meaning.trim()});
            setEditing(null);
        } catch(saveError) {
            setError(saveError.message || "Couldn't update this word.");
        } finally {
            setSaving(false);
        }
    }

    async function deleteWord(recordId, wordIndex){
        setError("");
        try {
            await onDeleteWord(recordId, wordIndex);
            if(editing?.recordId === recordId && editing.wordIndex === wordIndex) setEditing(null);
        } catch(deleteError) {
            setError(deleteError.message || "Couldn't delete this word.");
        }
    }

    return(
        <div className="voca-modal-overlay">
            <div className="voca-modal">
                <button className="close-voca-modal-button" onClick={onClose} aria-label="Close vocabulary">X</button>
                <h1>My Vocabulary📚</h1>
                {error && <p className="form-error" role="alert">{error}</p>}
                <div className="voca-export-controls">
                    <label htmlFor="voca-language-select">Choose a language</label>
                    <select id="voca-language-select" value={selectedLanguage} onChange={(event) => setSelectedLanguage(event.target.value)}>
                        <option value="">Select language</option>
                        {LANGUAGES.map(({name, flag}) => <option key={name} value={name}>{flag} {name}</option>)}
                    </select>
                    <button type="button" onClick={generateJpg} disabled={!selectedLanguage || languageItems.length === 0}>
                        Generate JPG
                    </button>
                </div>

                {!selectedLanguage && <p>Select a language to view and export its vocabulary.</p>}
                {selectedLanguage && languageItems.length === 0 && <p>No {selectedLanguage} vocabulary yet.</p>}
                {selectedLanguage && languageItems.length > 0 && (
                    <section className="voca-language-section">
                        <h2>{selectedLanguageInfo?.flag} {selectedLanguage}</h2>
                        {languageItems.map(({record, item, wordIndex}) => {
                                const isEditing = editing?.recordId === record.id && editing.wordIndex === wordIndex;
                                return (
                                    <div className="word-print" key={`${record.id}-${wordIndex}`}>
                                        {isEditing ? (
                                            <div className="voca-edit-row">
                                                <input aria-label="Word" value={word} onChange={(event) => setWord(event.target.value)} />
                                                <input aria-label="Meaning" value={meaning} onChange={(event) => setMeaning(event.target.value)} />
                                                <button onClick={saveEdit} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                                                <button onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
                                            </div>
                                        ) : (
                                            <>
                                                <p>{item.word} — {item.meaning}</p>
                                                <div className="voca-word-actions">
                                                    <button onClick={() => beginEdit(record.id, wordIndex, item)}>Edit</button>
                                                    <button onClick={() => deleteWord(record.id, wordIndex)}>Delete</button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                );
                        })}
                    </section>
                )}
                {records.every((day) => day.records.every((record) => !record.words?.length)) && <p>No vocabulary yet.</p>}
            </div>
        </div>
    );
}

export default VocaModal;
