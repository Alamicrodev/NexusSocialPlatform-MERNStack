
//used to download a file, by auto saving it as a blob and then downloading it.

//this is because if we download from cloudinary direct we don't get extention or name, 
//so we first get it as a blob, create a url 

export async function downloadFile(url: string, filename: string) {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Fetch failed')   

    const blob = await response.blob()
    const blobUrl = URL.createObjectURL(blob)   //URL.createObjectURL() is a native browser Web API that creates a temporary, local URL pointing directly to in-memory binary data (a Blob or File).

    const link = document.createElement('a')
    link.href = blobUrl
    link.download = filename                   //here we tell browser what should it name the downloading file 
    document.body.appendChild(link)            //now we can give it a name and extention.
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(blobUrl)
  } catch {
    // CORS or network failure — fall back to just opening it; better than a dead click
    window.open(url, '_blank')
  }
}