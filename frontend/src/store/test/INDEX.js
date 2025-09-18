const defaultState = {
  apiMessage: "?",
  healthStatus: "?"
}

export default function (state, action) {
  return { 
    ...defaultState,
  }
}