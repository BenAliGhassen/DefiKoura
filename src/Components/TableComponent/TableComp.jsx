import React from 'react'
import Table from 'react-bootstrap/Table';
import './TableCss.css'

// found: indexes of the answers already given. showAll: show them all (time is over)
function TableComp({ answers, found, showAll }) {

  const rows = Math.ceil(answers.length / 2)

  const cell = (index) => {
    if (!answers[index]) return ""
    return showAll || found.includes(index) ? answers[index].answer : index + 1
  }

  return (
    <div className='container'>
      <Table bordered className='w-75 m-auto text-center mb-5'>
        <tbody>
          {[...Array(rows).keys()].map(row => (
            <tr key={row}>
              <td>{cell(row)}</td>
              <td>{cell(row + rows)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}

export default TableComp
