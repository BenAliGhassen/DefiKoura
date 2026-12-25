import React from 'react';
import './FieldComp.css'
import { useLang } from '../../Data/Lang'

const FieldComp = ({nb,setPlayer}) => {
    const { t } = useLang()
    return (
        <div className='d-flex'>
            <input type='text' className='m-auto PlayerName'  placeholder={t.player(nb)}
            maxLength={20}
            onChange={(e)=>setPlayer(e.target.value)}
            />
        </div>
    );
}

export default FieldComp;
