import React from 'react'

export const alphabet = 'ABCD'

export function QuestionChoices({ question, answer, onAnswer, labelId }) {
  return <fieldset className="choices" aria-labelledby={labelId}>
    {question.choices.map((choice, i) => {
      const letter = alphabet[i]
      return <label className="choice" key={`${question.number}-${letter}`}>
        <input type="radio" name={`question-${question.number}`} checked={answer === letter} onChange={() => onAnswer(letter)} />
        <span className="choice-letter">{letter}</span><span>{choice}</span><i className="radio-indicator" />
      </label>
    })}
  </fieldset>
}
