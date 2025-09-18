function processData(data){
  return { apiMessage: data[0], healthStatus: data[1] }
}

export function pending (posts, payload, catched){
    if(catched) {
      return { ...posts, ...processData(catched) }
    }
    return posts
  }
  
  export function fulfilled (posts, payload, fromServer){
    return { ...posts, ...fromServer }
  }
  
  export function rejected (posts, payload, error){
    console.error(error)
    return posts;
  }
  
  export function action (payload,posts){
      return Promise.all([getServerData(),getDBStatus()])
                    .then(processData)
  }

  function getServerData(){
    return fetch('http://localhost:5001/api/hello')
      .then(res => res.json())
      .then(data => data.message)
  }

  function getDBStatus(){
    return fetch('http://localhost:5001/api/health')
      .then(res => res.json())
      .then(data => data.mongodb)
  }
