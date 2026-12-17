import React, { useState, useEffect, useRef } from 'react'
import CaptionComponent from '../utils/CaptionComponent'
import { Container, Button } from 'react-bootstrap';

import Form from 'react-bootstrap/Form';
import API from '../utils/api';
import axios from 'axios';
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';
import Error from '../Error'

const NuevoPrestamo = () => {

  var url = API.urlAPI
  const urlCliente = url + "clientes"
  const UrlPrestamo = url + "prestamos"
  const urlModalidadPago = url + "modalidades-pago"

 

  const navigate = useNavigate();
  const [cuentaImporteTotal, setCuentaImporteTotal] = useState(0)
  const [cuentaImporteCuota, setcuentaImporteCuota] = useState(0)
  const [interesGanado, setinteresGanado] = useState(0)

  const interes = useRef(null);
  const importecredito = useRef(null);
  const cantidadcuotas = useRef(null);
  const modalidad = useRef(null);
  const interescuota = useRef(null);
  const diasgracia = useRef(null);
  const [error , setError] = useState(false)

  // Funcion para Lista de clientes
  const [values, setValues] = useState([])
  const [optionCliente, setoptionCliente] = useState()
  
   //Lista modalidades de pago
   const [modalidadPago, setModalidadPago] = useState([])
   const [optionModalidadPago, setoptionModalidadPago] = useState()

  const ContainerStyle = {
    boxShadow: '1px 2px 9px white',
    background: 'white'
  };




  const [clientes, setClientes] = useState([]);


  // Post Clientes
  const NuevoPrestamo = () => {
    const PostPrestamo = {
      IdCliente: optionCliente,
      Modalidad: optionModalidadPago,
      TasaInteres: interes.current.value,
      ImporteCredito: importecredito.current.value,
      CantCuotas: cantidadcuotas.current.value,
      ImporteCuota: cuentaImporteCuota,
      importeTotal: cuentaImporteTotal,
      InteresPagos: interesGanado,
      PorcentajeInteres: interescuota.current.value,
      DiasdeGracia: diasgracia.current.value
    }

    const {IdCliente,Modalidad,TasaInteres, ImporteCredito, CantCuotas, ImporteCuota,importeTotal, InteresPagos, PorcentajeInteres, DiasdeGracia  } = PostPrestamo
    if ( [IdCliente,Modalidad,TasaInteres, ImporteCredito, CantCuotas, 
            ImporteCuota,importeTotal, InteresPagos, PorcentajeInteres, DiasdeGracia
         ].includes('')){
      setError(true)
      return;
    }
    setError(false)

    axios.post(UrlPrestamo, PostPrestamo)
      .then(response => {
        const result = response.data;
        toast.success("Prestamo Creado");
        console.log(result)
        //navigate("/DetallePrestamo/"+ response.data.Prestamo.IdPrestamo);
        console.log("Detalle Post: ", PostPrestamo)
      }
      )
      .catch(err => {
        console.log(err)
        console.log(UrlPrestamo)
        console.log(PostPrestamo)
      })
  }




  const getClientes = () => {
    axios.get(
      urlCliente
    )
      .then((response) => {
        setClientes({ clientes: response.data })
      })
      .catch((error) => {
        console.log(error);
      })
  }

  useEffect(() => {
    getClientes();
  }, [])

  // Capturo lo que los usuarios escriben en el input y lo guardo en el estado
  const handleChange = e => {
    setinteresGanado(Number(importecredito.current.value) * Number(interes.current.value) / 100)
    setCuentaImporteTotal(Number(importecredito.current.value * interes.current.value / 100) + Number(importecredito.current.value))
    setcuentaImporteCuota(cuentaImporteTotal / Number(cantidadcuotas.current.value))

  }



  useEffect(() => {
    fetch(urlCliente).then((data) => data.json()).then((val) => setValues(val))
    fetch(urlModalidadPago).then((data) => data.json()).then((valMol) => setModalidadPago(valMol))
  }, [])


  return (
    <div>

      <div >

        <br></br>


        <div>

          <Container style={ContainerStyle}>
            <br></br>
            <CaptionComponent titulo="Nuevo Prestamo"></CaptionComponent>
            <div className="form-group">
              <Form>
                <Form.Group>
                
                  <Form.Label>Cliente</Form.Label>
                  <Form.Control required = 'true' as='select'  onChange={(e) => setoptionCliente(e.target.value)}>
                    <option value=''>Seleccione un cliente</option>
                    {
                    values.map((opts, i) => <option key={i} value={opts.IdCliente} >{`Nombre: ${opts.Nombre} ${opts.Apellido} - DNI: ${opts.DNI}`}</option>)
                    }
                  </Form.Control>
                </Form.Group>
                <Form.Group>
                  <Form.Label>Modalidad</Form.Label>
                  <Form.Control as='select' name="modalidad" onChange={(e) => setoptionModalidadPago(e.target.value)}
                  >
                    <option value=''>Seleccione una modalidad</option>
                    {
                    modalidadPago.map((opts, i) => <option key={i} value={opts.Dias} >{opts.Descripcion}</option>)
                    }
                  </Form.Control>
                </Form.Group>
                <Form.Group>
                  <Form.Label>Interes</Form.Label>
                  <Form.Control type='number' required = 'true' name="interes" placeholder="Ingresar Interes" onChange={handleChange} ref={interes}  />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Importe Credito</Form.Label>
                  <Form.Control type='number' name="importecredito" placeholder="Ingresar el importe del credito" onChange={handleChange} ref={importecredito} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Cantidad Cuotas</Form.Label>
                  <Form.Control type='number' name="cantidadcuotas" placeholder="Ingresar la Cantidad de Cuotas" onChange={handleChange} ref={cantidadcuotas}  />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Importe Cuota</Form.Label>
                  <Form.Control type="number" name="importecuota" disabled="true" onChange={handleChange} value={cuentaImporteCuota}  />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Importe Total</Form.Label>
                  <Form.Control type="number"  name="importetotal" disabled="true" onChange={handleChange} value={cuentaImporteTotal} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Interes Ganado</Form.Label>
                  <Form.Control type="number"  name="interesganado" disabled="true" onChange={handleChange} value={interesGanado}  />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Interes Cuota</Form.Label>
                  <Form.Control type="number" name="interescuota" placeholder="Ingresar el interes de la cuota" onChange={handleChange} ref={interescuota} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Días de gracia</Form.Label>
                  <Form.Control type="number"  name="diasgracia" placeholder="Ingresar los dias de gracia" onChange={handleChange} ref={diasgracia}  />
        
                </Form.Group>
                <br></br>
                <Button  variant='secondary' size="lg" onClick={() => NuevoPrestamo()}>Generar Prestamo</Button>
                {error && 
                    <Error><p>Todos los campos son requeridos</p></Error>
                  }
              </Form>
              <div >


              </div>

            </div>
            <br></br>


            <br></br>
          </Container>

          <br></br>
        </div>
      </div>
      <br></br>



    </div>
  )
}

export default NuevoPrestamo