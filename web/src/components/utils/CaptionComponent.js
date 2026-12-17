import React from 'react'

const CaptionComponent = (props) => {

    const CaptionElement = () =>
    <h3 style={{
        borderRadius: '0.50em',
        textAlign: 'center',
        color: '#063970',
        border: '1px solid #063970',
        padding: '1.0rem',

    }}>
        {props.titulo}</h3>;

  return (
    <CaptionElement />
  )
}

export default CaptionComponent