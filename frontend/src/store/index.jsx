/*
TODO: ADD!
// loading True
export function pending (data, payload){

// loading True
export function stream(data,payload,event){
  return {...data, ... }
}

// loading False
export function fulfilled (data, payload, nextAnswer){

// loading Error
export function rejected (data, payload, error){

export function action (payload, data, onEvent){
  return new Promise((resolve, reject)=>{
      lib.eventSystem(({message,finshed}) => {
          if(finshed){
            resolve()
          } else {
            onEvent(incomingBlock)
          }
      })
    })
} */

    import { useState, createContext, useContext } from "react";
    import React from "react";
    import requireContext from "./read.js";
    /*
    // Mock for require.context
    const jestRequireContext = (base = '.', scanSubDirectories = false, regularExpression = /\.js$/) => {
      try{
    
        const fs = require('fs');
        const path = require('path');
        const files = {};
    
        function readDirectory(directory) {
          fs.readdirSync(directory).forEach((file) => {
            const fullPath = path.resolve(directory, file);
    
            if (fs.statSync(fullPath).isDirectory()) {
              if (scanSubDirectories) readDirectory(fullPath);
              return;
            }
    
            if (!regularExpression.test(fullPath)) return;
    
            files[fullPath] = true;
          });
        }
    
        readDirectory(path.resolve(__dirname, base));
    
        function Module(file) {
          return require(file);
        }
    
        Module.keys = () => Object.keys(files);
        return Module;
      }catch(err){
    
      }
    };*/
    //console.log(context)
    let currState = {};
    //let req = require(typeof jest === 'undefined' ? './jest.read.js' : './read.js')
    const req = requireContext//(global?.requireContext ||require.context)("./", true, /^(?!.*\.test\.(tsx|jsx|ts|js)$)(?!.*\/_.*\.(tsx|jsx|ts|js)$).*\.(tsx|jsx|ts|js)$/);
    
    
    //const req = require.context("./", true, /^(?!.*\.test\.(tsx|jsx|ts|js)$).*\.(tsx|jsx|ts|js)$/);
    //console.log(req)
    //const req = require.context('./', true, /^(?!.*\.test\.js$).*$/);
    const rootFns = {};
    const beforeFns = {};
    const afterFns = {};
    const loading = {};
    const stateTypes = {};
    const callBack4Event = [console.info];
    const onEvent = (...args)=>{
      callBack4Event.forEach(cb=>cb(...args))
    }
    let broadcastState2App = (newState,oldState) => { console.warn("broadcastState2App not set yet!!") };
    const localStorageResources = []
    const clearCache = (name)=>{
      localStorageResources.forEach(([key,clear]) => {
        if(!name || name === key){
          clear()
        }
      })
    }
    
    function isObject(value){
      // TODO: find out why this is braking the tests
      //return !! value && value.constructor === Object;
      return value instanceof Object && !Array.isArray(value);
    }
    
    function onlyStoreActions(path) {
        if (!path.startsWith("./") || path.split("/").pop()
                                          .split("\\").pop()
                                          .startsWith("_")) {
          return false;
        }
        // Check if the path ends with '.tsx' or '.js'
        const isJSorTSX = path.endsWith(".tsx") || path.endsWith(".jsx") || path.endsWith(".ts") || path.endsWith(".js");
        
        // Check if the path contains a subdirectory (more than one '/')
        const isInSubdirectory = (path.match(/\//g) || []).length > 1;
        //console.log(path,{isJSorTSX,isInSubdirectory})
        return isJSorTSX && isInSubdirectory;
    }
    
    //let InnerContext = false
    /*createContext(req.keys()
                                          .filter(onlyStoreActions)
                                          .reduce((acc, key) => {
      acc[key.split("/")[1]] = false
      return acc;
    },{}));*/
    
    function Store() {
      //Record<string, null | any[] | {[key: string]: any;}>
      /*if(!InnerContext){
        InnerContext = createContext({...currState})
      }*/
      const appState = useContext(InnerContext);
      //console.log("store - appState",appState)
      return new Proxy(appState, {
        get: (t, prop) => {
          prop = String(prop);
          if ("loading" === prop) {
            return loading;
          }
          if (prop in appState) {
            if (metaDataForStore.deferers[prop]) {
              metaDataForStore.deferers[prop]();
            }
            //console.log(prop,appState)
            return appState[prop];
          } else {
            //debugger
            console.error(prop, appState);
            throw new Error(`State has not root property called "${prop}"`);
          }
        },
        set: (target, prop, value) => {
          throw new Error("Sorry, can't rewrite state at Render time 🫠");
        },
      }); // END proxy
    } // END store
    
    const metaDataForStore = { deferers: {} };
    
    // ============================
    // ============================
    function checkIfHasActions(fileName, init) {
      const { action, pending, fulfilled, rejected } = init;
      if (!action) {
        throw new Error("./" + fileName + " has no action");
      }
      if ("function" !== typeof action) {
        throw new Error("./" + fileName + " action is not a function");
      }/*
      if (!pending) {
        throw new Error("./" + fileName + " has no pending");
      }
      if ("function" !== typeof pending) {
        throw new Error("./" + fileName + " pending is not a function");
      }*/
      if (!fulfilled) {
        throw new Error("./" + fileName + " has no fulfilled");
      }
      if ("function" !== typeof fulfilled) {
        throw new Error("./" + fileName + " fulfilled is not a function");
      }
      return init;
    } // END checkIfHasActions
    
    function getParentOfLastProp(obj, propArray) {
      if (!Array.isArray(propArray) || propArray.length === 0) {
        return null;
      }
    
      let current = obj;
      let parent = obj;
    
      for (let i = 0; i < propArray.length; i++) {
        const pathItem = propArray[i].split(".")[0];
        if (current[pathItem] === undefined) {
          return current; // Property path is broken
        }
        parent = current;
        current = current[pathItem];
      } // END for
    
      return parent;
    } // END getParentOfLastProp
    function splitAndFormat(str) {
        // Split the input string by "."
        let parts = str.split('.');
    
        // Take the first part
        let firstPart = parts[0];
    
        // Join the rest of the parts except the last one (which is the extension)
        let secondPart = parts.slice(1, -1).join('.');
    
        // Check if there was actually a second part
        if (secondPart) {
            return [firstPart, secondPart];
        } else {
            return [firstPart];
        }
    }
    
    const turnActionFn = ({ action, pending, fulfilled, rejected }, filePath, payload) => {
      const rootName = filePath[0];
      if(!pending){
        pending = (data,payload) => (data);
      }
      if(!rejected){
        rejected = (data, payload, error) => {console.error("filePath",error)};
      }
    
      const useLocalCache = typeof localStorage !== "undefined" && 2 < pending.length;
      const localStorageKey = useLocalCache ? JSON.stringify(["Context-Auto", ...filePath]) : "";
      //console.log(localStorageKey)
      localStorageResources.push([rootName,()=>{localStorage.removeItem(localStorageKey)}])
      const onlyFileName = filePath[filePath.length - 1].split(".")[0];
      payload = payload || null;//Object.freeze({});
      const actionoutput = action(payload,currState[rootName]);
      payload = {payload,type:genType(filePath.join("."))};
      const update = (result, fnThingCalled, payload) => {
    
        //debugger
        let fnName = "?"
        if(false === payload){
          fnName = "pending"
        } else if(true === payload){
          fnName = "fulfilled"
        } else if(payload instanceof Error){
          fnName = "rejected"
        }
        checkStatePropertyType(result, stateTypes[rootName], rootName,`${onlyFileName}.${fnName}`);
        const nextState = {
          [rootName]: result,
        };
        for (const otherName in rootFns) {
          if (otherName !== rootName) {
            if("function" !== typeof rootFns[otherName]){
              debugger
            }
            const output = rootFns[otherName](currState[otherName], payload, fnThingCalled);
            checkStatePropertyType(output, stateTypes[otherName], otherName);
            nextState[otherName] = output;
          }
        } // END for
        nextState[rootName] = afterFns[rootName](nextState[rootName],payload,currState[rootName])
        //currState = afterFns[rootName](nextState,payload,currState)
        broadcastState2App(nextState,currState);
        currState = nextState;
        //changeAppState(nextState);
      }; // END update
    
      if (actionoutput?.then) {
        const parent = getParentOfLastProp(loading, filePath);
    
        parent[onlyFileName] = true;
        let cache; // = undefined;
        if (useLocalCache) {
          const cacheFromDisk = localStorage.getItem(localStorageKey);
          if (cacheFromDisk) {
            try {
              cache = JSON.parse(cacheFromDisk);
            } catch (e) {
              console.error(e);
              localStorage.removeItem(localStorageKey);
            } // END catch
          } // END if
        } // END if useLocalCache
        let currPayload = {
          ...payload,type:redType([...payload.type,parent[onlyFileName]]), 
          resPayload:cache,
          state:currState[rootName]
        }
        update(pending(currState[rootName], payload.payload, cache), pending, currPayload);
        onEvent(` STORE@${Date.now()} - ${filePath.join(" > ").split(".").slice(0,-1)} : PENDING`,
        currState,currPayload)
        let hadnledByError = false
        actionoutput
          .catch((error) => {
            hadnledByError = true
            console.error(error)
            parent[onlyFileName] = error;
            currPayload = {...payload,type:redType([...payload.type,parent[onlyFileName]])}
            update(rejected(currState[rootName],  payload.payload, error), rejected, currPayload);
            onEvent(` STORE@${Date.now()} - ${filePath.join(" > ").split(".").slice(0,-1)} : REJECTED`,
            currState,currPayload)
          })
          .then((response) => {
            if(hadnledByError){
              // the store can handle problem in the action by 
              // problems in fulfilled are upto the developer
              return;
            }
    
            parent[onlyFileName] = false;
            currPayload = {
              ...payload,type:redType([...payload.type,parent[onlyFileName]]), 
              resPayload:response
            }
            //console.log("response",response)
            update(fulfilled(currState[rootName], payload.payload, response), fulfilled, currPayload);
            onEvent(` STORE@${Date.now()} - ${filePath.join(" > ").split(".").slice(0,-1)} : FULFILLED`,
            currState,currPayload)
            if (useLocalCache) {
              localStorage.setItem(localStorageKey, JSON.stringify(response));
            } // END if
          }); // END actionoutput.then
    
        return;
      } else if (undefined !== actionoutput) {
        throw new Error("./" + filePath + " action must return a promise or cancel with undefined");
      }
    }; // END turnActionFn
    
    const processPath = (metaData, fileName, pathParts, storePointer, first) => {
     
      let inAnOtherFn = false;
      const currentPart = pathParts[0];
      const onlyFileName = currentPart.split(".")[0];
      // Skip 'index.js' files for nested directories
    
      if (pathParts.length === 2 && first) {
        if (pathParts[1].startsWith("INDEX.")) {
          const fnsCodes = req("./" + fileName);
          rootFns[onlyFileName] = fnsCodes.default; 
          beforeFns[onlyFileName] = fnsCodes.before || (x => x);
          afterFns[onlyFileName] = fnsCodes.after || (x => x);
          const body = {type:genType(currentPart),payload:null}
          currState[onlyFileName] = rootFns[onlyFileName](undefined,body);
          //TODO: this should be only call once, after all the INDEXs have been processed
          onEvent(` STORE@${Date.now()} - ${onlyFileName} : DEFAULT`,currState,body)
          stateTypes[onlyFileName] = Array.isArray(currState[onlyFileName]) ? "ARR" : "OBJ";
          checkStatePropertyType(currState[onlyFileName], stateTypes[onlyFileName], onlyFileName,pathParts[1]);
          return;
        } else if (pathParts[1].startsWith("INIT.")) {
          turnActionFn(checkIfHasActions(fileName, req("./" + fileName)), metaData.hops, false);
          return;
        } else if (pathParts[1].startsWith("DEFER.")) {
          metaData.addDeferer(() => {
            turnActionFn(checkIfHasActions(fileName, req("./" + fileName)), metaData.hops, false);
          });
          return;
        } // END if
      } // END if
    
      if (pathParts.length === 1) {
        const logic = req("./" + fileName);
        const fn = logic.default;
        //if("function" === typeof logic.action){
        // fn = (currentState,arg) => turnActionFn(checkIfHasActions(fileName,logic),metaData.hops,arg)
        // }
        if ("function" !== typeof fn 
        &&  "function" !== typeof logic.action) {
          throw new Error(`File ${fileName} is not a function/action!`);
        }
    
        storePointer[onlyFileName] = (...arg) => {
          if(1 === arg.length && ! isObject(arg[0])){
                throw new Error(`${typeof arg[0]} was passed to ${fileName}. This need to be an object. Check you have not misspelled of the variable`);
          }
          arg = arg[0]
          if (inAnOtherFn) {
            throw new Error("Cant change state while in the middle of another state change");
          }
          inAnOtherFn = metaData;
          try {
            const { rootName, otherNames } = metaData;
    
            currState[rootName] = beforeFns[rootName](currState[rootName], arg)
    
            if ("function" === typeof logic.action) {
              //fn(currState[rootName],arg)
              turnActionFn(checkIfHasActions(fileName, logic), metaData.hops, arg);
              inAnOtherFn = false;
              return;
            }
    
            const output = fn(currState[rootName], arg);
            checkStatePropertyType(output, stateTypes[rootName], rootName, onlyFileName);
    
            const nextState = otherNames.reduce(
              (nextState, otherName) => {
    
                if("function" !== typeof rootFns[otherName]){
                  console.log(otherName,rootFns,rootFns[otherName])
                  debugger
                }
                
                nextState[otherName] = rootFns[otherName /*onlyFileName*/](
                  currState[otherName], { 
                    payload:arg, 
                    state:output,
                    type:genType(fileName.split("/").join(".")) 
                  }, storePointer[onlyFileName]);
                if(currState[otherName] && null === nextState[otherName]){
                  debugger
                }
                
                return nextState;
              },{
                [rootName]: afterFns[rootName](output, arg, currState[rootName])
               // output, 
                //fn(currState[rootName],arg)
              });
            broadcastState2App(nextState, currState);
            currState = nextState;
    
            //changeAppState(nextState);
    
            inAnOtherFn = false;
              //TODO: clean this up. 1)process path once & 2)check it there is any one reg on onEvent
            const filePath = fileName.split("/");
            //console.log(filePath)
            const type = genType(filePath.join("."))/*splitAndFormat(filePath.join("."));
            type.reduce((level,levelName,index,arr)=>{
              if(arr.length === index+1){
                level[levelName] = true
              }
              return level[levelName] = {}
            },type)*/
            onEvent(` STORE@${Date.now()} - ${fileName.split(".")[0].split("/").join(" > ")}`,
            nextState, {type,payload:arg})
          } catch (err) {
            inAnOtherFn = false;
            throw err;
          }
        }; // END obj[onlyFileName]
    
        storePointer[onlyFileName].toString = () => metaData.filePath;
      } else if (pathParts.length > 1) {
        // Create a nested object if it doesn't exist
        storePointer[currentPart] = storePointer[currentPart] || {};
        // Recursively process the remaining parts
        processPath(metaData, fileName, pathParts.slice(1), storePointer[currentPart], false);
      }
    }; // END processPath
    
    req
      .keys()
      //.filter(fileName=> !fileName.startsWith("./") || ! fileName.startsWith("./index."))
      .filter(onlyStoreActions)
      .forEach((filePath, index, arr) => {
        
        filePath = filePath.replace("./", "");
        const hops = filePath.split("/");
        const rootName = hops[0];
        const otherNames = arr.map((path) => path.split("/")[1])
                              .filter((item, i, s) => s.lastIndexOf(item) == i 
                                                   && item                != rootName);
        hops.reduce((loading, pathPart, index) => {
          pathPart = pathPart.split(".")[0];
          if (index !== hops.length - 1) {
            loading[pathPart] = loading[pathPart] || {};
          }
          return loading[pathPart];
        }, loading);
        //console.log(fileName,{a,b,c})
        processPath({
            rootName,
            otherNames,
            filePath,
            hops,
            addDeferer: (defer) => {
              metaDataForStore.deferers[rootName] = () => {
                defer();
                metaDataForStore.deferers[rootName] = false;
              };
            },
          },
          filePath,
          hops,
          Store,
          true);
      });
    
    export default Store;
    
    function checkStatePropertyType(newProp, typeEnum, nameProp, onlyFileName) {
      if ("OBJ" === typeEnum) {
        if ("object" !== typeof newProp || Array.isArray(newProp)) {
          throw new Error(`State property "${nameProp}" must be an object or null. Recived ${JSON.stringify(newProp)} from ${onlyFileName}`);
        }
      } else if ("ARR" === typeEnum) {
        if (!Array.isArray(newProp)) {
          throw new Error(`State property "${nameProp}" must be an Array`);
        }
      } else {
        //if(shouldThrow){
        //debugger
        throw new Error("Unknown type argument:" + typeEnum);
        // }
      } /*
        if("object" !== typeof newProp
            || !Array.isArray(newProp)){
            if(shouldThrow){
                throw new Error("State property must be an object, null or an array!!")
            }
            return false
        }*/
      return true;
    } // END checkStatePropertyType
    const InnerContext = createContext({...currState})
    const StateProvider = ({ children }) => {
      const [appState, setAppState] = useState(currState);
      broadcastState2App = (newState,oldState) => {
        // only re-render if the state has changed
        if (newState !== oldState) {
          setAppState(newState);
        }
      }
      
      //nextState =>  checkStatePropertyType(nextState) && setAppState(nextState)
      return <InnerContext.Provider value={appState}>{children}</InnerContext.Provider>;
    };
    const listen = (cb)=>{callBack4Event.push(cb)};
    export { StateProvider, listen, clearCache };
    
    function genType(filePathArr){
      return redType(splitAndFormat(filePathArr))
    }
    
    function redType(type){
      type = [...type]
      type.filter(x=>"string" === typeof x)
          .reduce((level,levelName,index,arr)=>{
            
        if(arr.length === index+1){
          if(arr.length+1 === type.length){
            const status = type[type.length - 1]
            if(true === status){
              level[levelName] = {
                pending:true
              }
            }else if(false === status){
              level[levelName] = {
                fulfilled:true
              }
            }else{
              level[levelName] = {
                rejected:true
              }
            }
          } else {
            level[levelName] = true
          }
        }else{
          level[levelName] = {}
        }
        return level[levelName]
      },type)
      return type
    }