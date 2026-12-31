window.LESSON={
 id:"docker",
 title:"Docker",
 minutes:8,
 lede:"Docker packs an app and everything it needs into one image, so the app runs the same way on your laptop and on a server.",
 problem:[
  "Your PDF summary app works on your laptop. You copy it to a server, and the first request fails. The server has an older Python, and one library your laptop had installed is missing. Nothing in the code changed, but the place it runs did.",
  "The usual fix is to write down everything the app needs, and then build the same environment every time. Docker does that with an image, which is a packed copy of the app, its libraries and the system files it uses.",
  "The build also has a cost. Each step takes time, so the order of the steps decides how long a small code change takes to ship."
 ],
 watch:{
  title:"Watch an image come together",
  caps:[
   "The app works on your laptop and fails on the server. The two machines have different Python versions and different libraries, so the same code behaves differently.",
   "An image packs the app, its libraries and the system files as layers, one on top of another. The machine that runs it gets the same layers every time.",
   "Each layer is cached. If you change only your code, the layers below it are reused and only the last few are rebuilt, which is often far quicker than building everything again.",
   "A container is a running copy of the image. The same image runs anywhere with the same kind of processor. A container shares the host's kernel, so it is lighter than a full virtual machine."
  ]
 },
 try:{
  title:"Order the steps and see what rebuilds",
  intro:"Each Dockerfile step is a layer. Change the order, say what changed, and see which layers are reused. The times are made up.",
  notice:[
   "Set what changed to “My code”. Only the last layers rebuild, and the total is 1 s. Set it to “The requirements” and the install step runs again, so the total is 92 s.",
   "Use the Up and Down buttons to move “Install libraries” above the copy of the requirements file. The panel refuses the order and says why: the install needs that file, and it has not been copied yet.",
   "Reset the order, then move “Copy code” above “Install libraries” and choose “My code”. The rebuild now takes 91 s, because a small code change forces the libraries to install again."
  ]
 },
 example:{
  title:"A Dockerfile, line by line",
  intro:"This is a Dockerfile, not Python, so it is shown as text and is not run here. Each line adds a layer or sets how the container starts.",
  run:false,
  rows:[
   {code:"FROM python:3.13-slim",note:"The base image: a small Linux system with Python 3.13 already installed. Everything else is built on top of it."},
   {code:"WORKDIR /app",note:"Sets the folder inside the image where the next commands run."},
   {code:"COPY requirements.txt .",note:"Copies only the list of libraries. Copying this file first lets the install step below be cached."},
   {code:"RUN pip install --no-cache-dir -r requirements.txt",note:"Installs the libraries. This layer is reused until requirements.txt changes."},
   {code:"COPY . .",note:"Copies the rest of the code. This changes often, so it sits near the end, where a change rebuilds only a few layers."},
   {code:"RUN useradd --create-home app\nUSER app",note:"Creates a user that is not root, then runs the app as that user. The user has to exist before USER can name it."},
   {code:"CMD [\"python\", \"app.py\"]",note:"The start command, used when a container begins from this image. app.py is a placeholder name for the app's entry file."}
  ],
  after:"Docker reuses a layer only while its inputs are the same as last time. A change at one line rebuilds that line and every line below it."
 },
 fit:{
  text:"Docker helps wherever the same app must run in more than one place: your laptop, a test server, a colleague's machine, a cloud service. It also writes the environment down, so anyone can build it again. Pin the versions if a rebuild next month should use the same parts.",
  use:[
   "Apps that depend on a specific Python version or on system libraries",
   "Services that will run on a server or in the cloud",
   "Shared test environments that must match production"
  ],
  avoid:[
   "Putting API keys or passwords into the image. Anyone who gets the image can often read them.",
   "Saving uploaded files or a database inside the container. They are lost when it is removed.",
   "Leaving versions unpinned, so a rebuild quietly picks up new libraries"
  ],
  next:[
   {title:"Testing and shipping automatically",why:"A pipeline builds the image on every change and runs the checks against it."},
   {title:"Slow work in the background",why:"Background workers can run as containers too, often from the same image."}
  ]
 },
 check:[
  {q:"You change one line in app.py and rebuild the image. Why does the install step not run again?",options:[
   {t:"Docker skips the build step whenever only one line of code changes",why:"Docker does not decide by size. It reuses a layer only when the inputs to that layer are the same as before."},
   {t:"The install layer's inputs have not changed, so Docker reuses it",right:true,why:"Each layer is cached. The code is copied after the install, so a change to the code leaves the install layer alone."},
   {t:"The install step is skipped on purpose for code changes only",why:"Docker has no idea what a step is for. It only compares the inputs to each layer with the last build."}
  ],see:"try"},
  {q:"One Dockerfile step copies in a file holding an API key, and a later step deletes that file. Is the key safe?",options:[
   {t:"Yes, because the file was deleted and is gone from the image for good",why:"A later step that deletes a file does not remove it from the layer that already holds it."},
   {t:"Yes, because Docker encrypts each layer of the image automatically",why:"Docker does not encrypt layers for you. A value stored in a layer can be read by anyone who can get the image."},
   {t:"No, the key stays in an earlier layer that anyone with the image can open",right:true,why:"Keep secrets out of the image, and supply them when the container runs."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Put the steps that change least first. The base image and the installed libraries change rarely, so they go early and their layers stay cached. The code changes often, so it goes last. A .dockerignore file keeps files the build does not need, such as caches and local environments, out of the build, so those files cannot break the cache.",
   "Pin the versions of the base image and the libraries. An unpinned build may get new versions without any change to your files. Even a tag such as python:3.13-slim gets updated over time. To get exactly the same base image, pin its digest, a fingerprint of one exact version. Secrets are the other rule: never bake them into an image. Give them to the container when it starts.",
   "A container's own files are removed with the container. Anything that must survive, such as uploaded PDFs or a database, belongs in a volume, which lives outside the container and can be attached to a new one."
  ],
  sources:[
   {title:"Docker: build cache",url:"https://docs.docker.com/build/cache/"},
   {title:"Dockerfile reference",url:"https://docs.docker.com/reference/dockerfile/"}
  ]
 },
 recap:"An image packs your app into cached layers, so put the steps that change least first. Keep secrets out of the image and keep data in volumes."
}
